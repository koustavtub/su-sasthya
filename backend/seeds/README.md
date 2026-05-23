# Database Seeds

SQL seed scripts that populate reference / lookup tables. Run **after** all migrations.

## Running seeds

```bash
# Preferred — via Make (handles infra + migrations first)
make seed

# Manual
psql $DATABASE_URL < seeds/001_reference_data.sql
```

All `INSERT` statements use `ON CONFLICT DO NOTHING`, so they are safe to run multiple times.

## Seed files

| File | Contents |
|------|----------|
| `001_reference_data.sql` | Hospitals, departments, doctor degrees, lab tests, OT rooms, surgical procedures |

## Reference tables populated

| Table | Records | Description |
|-------|---------|-------------|
| `ref_hospitals` | 64 | Official WB Health portal hospital list (ddlHospitalName) |
| `ref_departments` | 62 | Clinical, diagnostic, and support departments |
| `ref_doctor_degrees` | 67 | Undergraduate, PG diploma, MD/MS, superspecialty, fellowship, doctorate |
| `ref_lab_tests` | 90+ | Common lab investigations across all categories |
| `ref_ot_rooms` | 22 | Operating theater rooms |
| `ref_surgical_procedures` | 80+ | Surgical procedures by specialty |

## WB Medical Council Registration Number Format

West Bengal Medical Council registration numbers follow the pattern:

```
WBMC/YYYY/NNNNN
```

Example: `WBMC/2018/12345`

Use this as the placeholder / validation hint in the **License / Registration No.** field of doctor forms.
