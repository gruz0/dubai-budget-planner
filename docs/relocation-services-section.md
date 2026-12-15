# PRD: Relocation Services Section for Dubai Budget Planner

## Overview

Extend the existing Dubai Budget Planner by adding a new expandable section **Relocation Services**. The goal is to cover one-time expenses related to moving into Dubai (before settling into a permanent residence). This will help individuals, companies, and relocation agencies plan and forecast total relocation costs.

## Goals

- Provide users with a structured way to estimate relocation-related costs.
- Mirror the expandable design of current sections (e.g., **Utilities & Services**).
- Include pre-filled info, cost ranges, and tooltips to educate users.
- Keep the feature optional, but valuable for HRs, relocation agencies, and individuals.

## Section: Relocation Services

**Type:** One-time expenses (AED)

### Subsections

1. **Plane Tickets**
   - Description: Flight tickets for employees, family members, or dependents.
   - Fields:
     - Adults (number × cost each)
     - Children (number × cost each)
     - Total (auto-calculated)

   - Typical Range: AED 1,500–3,000 per adult.

2. **Temporary Stay (Hotels / Apartments)**
   - Description: Accommodation for first days/weeks in Dubai (hotel, serviced apartment, Airbnb).
   - Fields:
     - Nights (number)
     - Cost per night
     - Total (auto-calculated)

   - Typical Range: AED 200–600/night.

3. **Airport Transfer / Taxi**
   - Description: Taxi, Careem/Uber, or private driver from airport.
   - Fields:
     - Trips (number)
     - Cost per trip
     - Total (auto-calculated)

   - Typical Range: AED 50–150 per trip.

4. **Visa & Medicals**
   - Description: Entry permit, residence visa stamping, Emirates ID, and mandatory medical tests.
   - Fields:
     - Adults (number × cost each)
     - Children (number × cost each)
     - Total (auto-calculated)

   - Typical Range: AED 3,000–6,000 per adult.

5. **Pets (Optional Toggle)**
   - Description: Costs for transporting pets (air cargo, vet certificates, quarantine).
   - Fields:
     - Pets (number × cost each)
     - Total (auto-calculated)

   - Typical Range: AED 5,000–15,000 per pet.

## UX Notes

- Follow same expandable design as **Utilities & Services**.
- Each subsection includes:
  - Short description (tooltip available).
  - Input fields (number + cost).
  - Auto-calculated totals.

- Default state: only Plane Tickets, Temporary Stay, Airport Transfer, and Visa visible. Pets shown only when toggled on.

## Future Enhancements (not in MVP)

- Templates: "Single professional", "Family with kids", "Executive relocation".
- Export/Share functionality for HR & relocation agencies.
- Interactive checklists (e.g., "Have you arranged this yet?").
