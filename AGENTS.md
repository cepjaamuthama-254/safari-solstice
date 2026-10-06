# Architecture rules

- Share country and visit-date formatting through a review metadata utility so guest, admin, and homepage labels remain consistent.
- Store guest-selected country codes separately from detected analytics locations, and never infer visit dates from review timestamps.
- Render country flags with bundled flag components rather than emoji so they remain visible on systems without flag emoji fonts.