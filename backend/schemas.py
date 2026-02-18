from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import date, datetime
from enum import Enum


class AttendanceStatus(str, Enum):
    PRESENT = "Present"
    ABSENT = "Absent"


# ── Employee Schemas ──────────────────────────────────────────────────────────


class EmployeeCreate(BaseModel):
    employee_id: str
    full_name: str
    email: EmailStr
    department: str

    @field_validator("employee_id", "full_name", "department")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class EmployeeResponse(BaseModel):
    id: int
    employee_id: str
    full_name: str
    email: str
    department: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Attendance Schemas ────────────────────────────────────────────────────────


class AttendanceCreate(BaseModel):
    employee_id: int
    date: date
    status: AttendanceStatus


class AttendanceResponse(BaseModel):
    id: int
    employee_id: int
    date: date
    status: AttendanceStatus
    created_at: datetime
    employee: Optional[EmployeeResponse] = None

    model_config = {"from_attributes": True}


class AttendanceSummary(BaseModel):
    employee_id: int
    employee_name: str
    employee_code: str
    department: str
    total_present: int
    total_absent: int
    total_days: int


# ── Dashboard Schema ──────────────────────────────────────────────────────────


class DashboardStats(BaseModel):
    total_employees: int
    present_today: int
    absent_today: int
    total_attendance_records: int
