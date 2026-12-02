-- Demo data. Run after schema.sql.
-- Demo accounts (all fictional): demo / alice / bob, password for each: demo1234
-- The hash below is bcrypt (10 rounds) of "demo1234"; the plain password is never stored.

insert into public.categories (name) values
    ('General'), ('Study'), ('Gaming'), ('Tech'), ('Music'), ('Movies & TV'),
    ('Sports'), ('Art & Design'), ('Books'), ('Food'), ('Travel'), ('Random');

insert into public.users (username, password_hash) values
    ('demo',  '$2b$10$BnSky/3QWy.eaZDI3BxqR.KznTyxom6W/gP8/2.RIUmYatbypQdWS'),
    ('alice', '$2b$10$BnSky/3QWy.eaZDI3BxqR.KznTyxom6W/gP8/2.RIUmYatbypQdWS'),
    ('bob',   '$2b$10$BnSky/3QWy.eaZDI3BxqR.KznTyxom6W/gP8/2.RIUmYatbypQdWS');

insert into public.rooms (title, description, category_id, owner_id, status)
select r.title, r.description, c.id, u.id, r.status
from (values
    ('Welcome Lounge',        'Say hi and meet new people.',                          'General', 'demo',  'open'),
    ('Weekend Plans',         'What is everyone doing this weekend?',                 'General', 'alice', 'open'),
    ('Old Announcements',     'Archive of past announcements. Read only.',            'General', 'demo',  'closed'),
    ('Exam Prep: Databases',  'Revise joins, keys and normalisation together.',       'Study',   'alice', 'open'),
    ('Pomodoro Focus Room',   'Work 25 minutes, chat 5. Repeat.',                     'Study',   'bob',   'open'),
    ('Last Semester Notes',   'Notes from last semester. The term is over.',          'Study',   'bob',   'closed'),
    ('Co-op Game Night',      'Find teammates for Friday night games.',               'Gaming',  'bob',   'open'),
    ('Indie Game Picks',      'Share small games you enjoyed recently.',              'Gaming',  'demo',  'open'),
    ('Web Dev Help',          'Stuck on HTML, CSS or JavaScript? Ask here.',          'Tech',    'demo',  'open'),
    ('Build a PC Together',   'Parts lists, budgets and advice.',                     'Tech',    'alice', 'open')
) as r (title, description, category, owner, status)
join public.categories c on c.name = r.category
join public.users u on u.username = r.owner;

insert into public.messages (room_id, user_id, content, created_at)
select r.id, u.id, m.content, now() - m.minutes_ago * interval '1 minute'
from (values
    ('Welcome Lounge', 'demo',  'Welcome everyone!', 30),
    ('Welcome Lounge', 'alice', 'Hi! Glad to be here.', 29),
    ('Web Dev Help',   'bob',   'How do I center a div?', 12),
    ('Web Dev Help',   'demo',  'Try display: grid; place-items: center;', 10)
) as m (room, sender, content, minutes_ago)
join public.rooms r on r.title = m.room
join public.users u on u.username = m.sender;

insert into public.friendships (requester_id, addressee_id, status)
select a.id, b.id, f.status
from (values ('demo', 'alice', 'accepted'), ('bob', 'demo', 'pending')) as f (requester, addressee, status)
join public.users a on a.username = f.requester
join public.users b on b.username = f.addressee;
