/** The slot `s` fits inside hours the doctor currently works. */
export const IN_HOURS = `EXISTS(SELECT 1 FROM provider.open_windows r WHERE r.doctor_id=s.doctor_id AND r.weekday=extract(dow FROM s.slot_start AT TIME ZONE 'Asia/Kolkata')
      AND (r.day IS NULL OR r.day=(s.slot_start AT TIME ZONE 'Asia/Kolkata')::date)
      AND extract(epoch FROM (s.slot_start AT TIME ZONE 'Asia/Kolkata')::time)/60>=r.start_minute
      AND (extract(epoch FROM (s.slot_start AT TIME ZONE 'Asia/Kolkata')::time)+extract(epoch FROM s.slot_end-s.slot_start))/60<=r.end_minute)`

/**
 * What makes a calendar slot bookable. Expects provider.appointment_slots as
 * `s`. One definition, so a day counted in search can never disagree with the
 * times shown on the booking page. Start times overlap each other, so one
 * booking also hides every start that would run into it. The five minutes
 * leave an instant booking time to be paid for. No visit is longer than two
 * hours (see schedule_rules), which keeps the overlap check on the index.
 * A lapsed hold or a cancellation can free a time the clinic has since dropped
 * from its hours, so the current hours are checked too.
 */
export const OPEN_SLOT = `s.slot_start>now()+interval '5 minutes'
    AND (s.status='AVAILABLE' OR (s.status='HELD' AND s.locked_until<now()))
    AND ${IN_HOURS}
    AND NOT EXISTS(SELECT 1 FROM provider.schedule_exceptions e WHERE e.doctor_id=s.doctor_id AND e.day=(s.slot_start AT TIME ZONE 'Asia/Kolkata')::date AND e.closed)
    AND NOT EXISTS(SELECT 1 FROM provider.appointment_slots o WHERE o.doctor_id=s.doctor_id AND o.slot_id<>s.slot_id AND (o.status='BOOKED' OR (o.status='HELD' AND o.locked_until>now())) AND o.slot_start<s.slot_end AND o.slot_start>s.slot_start-interval '2 hours' AND o.slot_end>s.slot_start)
    AND NOT EXISTS(SELECT 1 FROM clinic.scheduled_visits v WHERE v.doctor_id=s.doctor_id AND v.state='SCHEDULED' AND v.starts_at<s.slot_end AND v.ends_at>s.slot_start)
    AND NOT EXISTS(SELECT 1 FROM clinic.calendar_blocks b WHERE b.doctor_id=s.doctor_id AND b.status='ACTIVE' AND b.starts_at<s.slot_end AND b.ends_at>s.slot_start)`
