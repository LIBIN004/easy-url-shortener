from datetime import datetime
from typing import List

from pydantic import BaseModel, field_validator


class URLCreateRequest(BaseModel):
    original_url: str

    @field_validator("original_url")
    @classmethod
    def must_be_valid_url(cls, v: str) -> str:
        v = (v or "").strip()
        if not v:
            raise ValueError("URL must not be empty")
        if not (v.startswith("http://") or v.startswith("https://")):
            raise ValueError("URL must start with http:// or https://")
        if len(v) > 2048:
            raise ValueError("URL is too long")
        # very light shape check: needs at least one dot after the scheme
        rest = v.split("://", 1)[1]
        if "." not in rest.split("/")[0]:
            raise ValueError("URL does not look valid")
        return v


class URLResponse(BaseModel):
    id: int
    original_url: str
    short_code: str
    short_url: str
    created_at: datetime
    click_count: int

    model_config = {"from_attributes": True}


class ClickPoint(BaseModel):
    date: str
    clicks: int


class AnalyticsResponse(BaseModel):
    id: int
    original_url: str
    short_code: str
    short_url: str
    created_at: datetime
    click_count: int
    last_accessed_at: datetime | None
    clicks_by_day: List[ClickPoint]


class StatsPoint(BaseModel):
    date: str
    clicks: int
    creations: int


class StatsResponse(BaseModel):
    points: List[StatsPoint]
