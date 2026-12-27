from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field

CefrLevel = Literal["A1", "A2", "B1", "B2", "C1", "C2"]
TemplateId = Literal["europass", "lebenslauf", "swiss", "nordic", "executive"]
AccentPaletteId = Literal["eu-cobalt", "prussian-slate", "alpine-pine", "bordeaux", "graphite"]
CountryCode = Literal["EU", "DE", "FR", "GB", "NL", "CH", "ES", "IT", "PL", "SE"]


class SectionVisibility(BaseModel):
    photo: bool = True
    dateOfBirth: bool = False
    nationality: bool = True
    gender: bool = False
    drivingLicense: bool = False
    summary: bool = True
    experience: bool = True
    education: bool = True
    languages: bool = True
    skills: bool = True
    projects: bool = False
    certifications: bool = False
    volunteering: bool = False
    publications: bool = False
    awards: bool = False
    references: bool = False
    signature: bool = False
    gdprConsent: bool = False


class PersonalInfo(BaseModel):
    firstName: str = ""
    lastName: str = ""
    jobTitle: str = ""
    email: str = ""
    phone: str = ""
    streetAddress: str = ""
    postalCode: str = ""
    city: str = ""
    country: str = ""
    dateOfBirth: str = ""
    nationality: str = ""
    gender: str = ""
    drivingLicense: str = ""
    linkedin: str = ""
    github: str = ""
    website: str = ""
    photoUrl: str = ""


class ExperienceItem(BaseModel):
    id: str = ""
    role: str = ""
    employer: str = ""
    city: str = ""
    country: str = ""
    department: str = ""
    startDate: str = ""
    endDate: str = ""
    current: bool = False
    description: str = ""
    highlights: list[str] = Field(default_factory=list)


class EducationItem(BaseModel):
    id: str = ""
    qualification: str = ""
    institution: str = ""
    city: str = ""
    country: str = ""
    fieldOfStudy: str = ""
    eqfLevel: str = ""
    grade: str = ""
    startDate: str = ""
    endDate: str = ""
    current: bool = False
    thesis: str = ""


class LanguageItem(BaseModel):
    id: str = ""
    language: str = ""
    listening: CefrLevel = "B2"
    reading: CefrLevel = "B2"
    spokenInteraction: CefrLevel = "B2"
    spokenProduction: CefrLevel = "B2"
    writing: CefrLevel = "B2"
    certificate: str = ""


class SkillGroup(BaseModel):
    id: str = ""
    category: str = ""
    skills: list[str] = Field(default_factory=list)


class ProjectItem(BaseModel):
    id: str = ""
    name: str = ""
    role: str = ""
    date: str = ""
    url: str = ""
    description: str = ""


class CertificationItem(BaseModel):
    id: str = ""
    name: str = ""
    issuer: str = ""
    date: str = ""
    credentialId: str = ""


class VolunteeringItem(BaseModel):
    id: str = ""
    role: str = ""
    organisation: str = ""
    city: str = ""
    startDate: str = ""
    endDate: str = ""
    current: bool = False
    description: str = ""


class PublicationItem(BaseModel):
    id: str = ""
    title: str = ""
    publisher: str = ""
    date: str = ""
    url: str = ""


class AwardItem(BaseModel):
    id: str = ""
    title: str = ""
    issuer: str = ""
    date: str = ""
    description: str = ""


class ReferenceItem(BaseModel):
    id: str = ""
    name: str = ""
    role: str = ""
    organisation: str = ""
    email: str = ""
    phone: str = ""


class ResumePayload(BaseModel):
    id: str = "resume"
    title: str = "European CV"
    targetCountry: CountryCode = "EU"
    template: TemplateId = "europass"
    accent: AccentPaletteId = "eu-cobalt"
    font: Literal["sans", "serif"] = "sans"
    updatedAt: str = ""
    showEuropassMark: bool = True
    visibility: SectionVisibility = Field(default_factory=SectionVisibility)
    personal: PersonalInfo = Field(default_factory=PersonalInfo)
    summary: str = ""
    experience: list[ExperienceItem] = Field(default_factory=list)
    education: list[EducationItem] = Field(default_factory=list)
    motherTongues: list[str] = Field(default_factory=list)
    languages: list[LanguageItem] = Field(default_factory=list)
    skillGroups: list[SkillGroup] = Field(default_factory=list)
    projects: list[ProjectItem] = Field(default_factory=list)
    certifications: list[CertificationItem] = Field(default_factory=list)
    volunteering: list[VolunteeringItem] = Field(default_factory=list)
    publications: list[PublicationItem] = Field(default_factory=list)
    awards: list[AwardItem] = Field(default_factory=list)
    references: list[ReferenceItem] = Field(default_factory=list)
    signatureCity: str = ""
    signatureDate: str = ""
    gdprClause: str = ""
