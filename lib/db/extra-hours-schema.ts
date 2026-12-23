/** Hours a doctor opens on one date, on top of the weekly rules. */
export const EXTRA_HOURS = `
CREATE TABLE provider.extra_hours (
 id TEXT PRIMARY KEY, doctor_id TEXT NOT NULL REFERENCES provider.doctors(id), day DATE NOT NULL,
 start_minute SMALLINT NOT NULL CHECK(start_minute BETWEEN 0 AND 1439), end_minute SMALLINT NOT NULL CHECK(end_minute BETWEEN 1 AND 1440),
 duration_minutes SMALLINT NOT NULL CHECK(duration_minutes BETWEEN 5 AND 120),
 CHECK(end_minute > start_minute), UNIQUE(doctor_id,day,start_minute)
);
-- Every window a doctor works. day is null when it repeats weekly.
CREATE VIEW provider.open_windows AS
 SELECT doctor_id,weekday,NULL::date AS day,start_minute,end_minute,duration_minutes FROM provider.schedule_rules WHERE enabled
 UNION ALL SELECT doctor_id,extract(dow FROM day)::smallint,day,start_minute,end_minute,duration_minutes FROM provider.extra_hours;
`
