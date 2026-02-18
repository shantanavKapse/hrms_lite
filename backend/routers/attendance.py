from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func
from typing import List, Optional
from datetime import date
from database import get_db
from models import Employee, Attendance, AttendanceStatus
from schemas import (
    AttendanceCreate,
    AttendanceResponse,
    AttendanceSummary,
    DashboardStats,
)

router = APIRouter()


@router.post(
    "/attendance",
    response_model=AttendanceResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Mark attendance for an employee",
)
def mark_attendance(attendance: AttendanceCreate, db: Session = Depends(get_db)):
    # Verify employee exists
    employee = db.query(Employee).filter(Employee.id == attendance.employee_id).first()
    if not employee:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Employee with ID {attendance.employee_id} not found.",
        )

    # Check for duplicate attendance on same date
    existing = (
        db.query(Attendance)
        .filter(
            Attendance.employee_id == attendance.employee_id,
            Attendance.date == attendance.date,
        )
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Attendance for this employee on {attendance.date} already exists.",
        )

    db_attendance = Attendance(
        employee_id=attendance.employee_id,
        date=attendance.date,
        status=attendance.status,
    )
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)

    # Load with employee relationship
    db.refresh(db_attendance)
    result = (
        db.query(Attendance)
        .options(joinedload(Attendance.employee))
        .filter(Attendance.id == db_attendance.id)
        .first()
    )
    return result


@router.get(
    "/attendance",
    response_model=List[AttendanceResponse],
    summary="Get all attendance records",
)
def get_attendance(
    employee_id: Optional[int] = Query(None, description="Filter by employee ID"),
    date_filter: Optional[date] = Query(
        None, alias="date", description="Filter by date"
    ),
    db: Session = Depends(get_db),
):
    query = db.query(Attendance).options(joinedload(Attendance.employee))

    if employee_id is not None:
        query = query.filter(Attendance.employee_id == employee_id)

    if date_filter is not None:
        query = query.filter(Attendance.date == date_filter)

    records = query.order_by(Attendance.date.desc(), Attendance.created_at.desc()).all()
    return records


@router.get(
    "/attendance/summary",
    response_model=List[AttendanceSummary],
    summary="Get attendance summary per employee",
)
def get_attendance_summary(db: Session = Depends(get_db)):
    employees = db.query(Employee).all()
    summaries = []

    for emp in employees:
        total_present = (
            db.query(Attendance)
            .filter(
                Attendance.employee_id == emp.id,
                Attendance.status == AttendanceStatus.PRESENT,
            )
            .count()
        )
        total_absent = (
            db.query(Attendance)
            .filter(
                Attendance.employee_id == emp.id,
                Attendance.status == AttendanceStatus.ABSENT,
            )
            .count()
        )
        summaries.append(
            AttendanceSummary(
                employee_id=emp.id,
                employee_name=emp.full_name,
                employee_code=emp.employee_id,
                department=emp.department,
                total_present=total_present,
                total_absent=total_absent,
                total_days=total_present + total_absent,
            )
        )

    return summaries


@router.get(
    "/dashboard",
    response_model=DashboardStats,
    summary="Get dashboard statistics",
)
def get_dashboard_stats(db: Session = Depends(get_db)):
    today = date.today()
    total_employees = db.query(Employee).count()
    present_today = (
        db.query(Attendance)
        .filter(
            Attendance.date == today,
            Attendance.status == AttendanceStatus.PRESENT,
        )
        .count()
    )
    absent_today = (
        db.query(Attendance)
        .filter(
            Attendance.date == today,
            Attendance.status == AttendanceStatus.ABSENT,
        )
        .count()
    )
    total_records = db.query(Attendance).count()

    return DashboardStats(
        total_employees=total_employees,
        present_today=present_today,
        absent_today=absent_today,
        total_attendance_records=total_records,
    )
