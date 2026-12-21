create index activity_by_invitation on santa.activity(draw_id,giver,occurred_at);
create index couples_by_partner on santa.couples(event_id,partner,member);
