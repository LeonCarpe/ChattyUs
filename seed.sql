-- ─────────────────────────────────────────────
-- Between Us App – Seed Data
-- Run in Neon SQL Editor: https://console.neon.tech
-- ─────────────────────────────────────────────

-- ── AI Advisor Bot user (required for /api/cron/ai-respond) ─────────────────

INSERT INTO users (id, email, name, username, bio) VALUES
  ('ai-bot', 'ai@betweenus.app', 'Between Us IA', 'betweenusai',
   'Asistente de IA. Doy un primer consejo mientras la comunidad responde. / AI assistant providing an initial response while the community weighs in.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_reputations (user_id, advice_count)
VALUES ('ai-bot', 0)
ON CONFLICT (user_id) DO NOTHING;

-- ── Test Users (passwords are bcrypt of "password123") ──────────────────────

INSERT INTO users (id, email, name, username, bio, password_hash) VALUES
  ('u1', 'ana@example.com',    'Ana García',     'ana_g',     'Psicóloga de pareja. Creo en la comunicación honesta.', '$2b$10$K.0HwpsoPDGaB/atFBmmXOGTw4ceeg33.WqxCmwYMoSa8NxR4pOdS'),
  ('u2', 'carlos@example.com', 'Carlos Ruiz',    'carlosruiz', 'He pasado por muchas relaciones. Aprendo de cada una.', '$2b$10$K.0HwpsoPDGaB/atFBmmXOGTw4ceeg33.WqxCmwYMoSa8NxR4pOdS'),
  ('u3', 'marta@example.com',  'Marta López',    'marta_lp',  'Terapeuta en formación. Me apasiona ayudar.', '$2b$10$K.0HwpsoPDGaB/atFBmmXOGTw4ceeg33.WqxCmwYMoSa8NxR4pOdS'),
  ('u4', 'sergio@example.com', 'Sergio Mora',    'sergiom',   'Vivo en Madrid. Creo en la honestidad ante todo.', '$2b$10$K.0HwpsoPDGaB/atFBmmXOGTw4ceeg33.WqxCmwYMoSa8NxR4pOdS'),
  ('u5', 'laura@example.com',  'Laura Vidal',    'laura_v',   'Amante del running y las relaciones sanas.', '$2b$10$K.0HwpsoPDGaB/atFBmmXOGTw4ceeg33.WqxCmwYMoSa8NxR4pOdS'),
  ('u6', 'james@example.com',  'James Wilson',   'jwilson',   'Life coach. I believe every relationship can grow.', '$2b$10$K.0HwpsoPDGaB/atFBmmXOGTw4ceeg33.WqxCmwYMoSa8NxR4pOdS'),
  ('u7', 'emily@example.com',  'Emily Chen',     'emily_c',   'Therapist. Helping people navigate relationships since 2015.', '$2b$10$K.0HwpsoPDGaB/atFBmmXOGTw4ceeg33.WqxCmwYMoSa8NxR4pOdS')
ON CONFLICT (email) DO NOTHING;

INSERT INTO user_reputations (user_id, advice_count) VALUES
  ('u1', 0), ('u2', 0), ('u3', 0), ('u4', 0), ('u5', 0), ('u6', 0), ('u7', 0)
ON CONFLICT (user_id) DO NOTHING;

-- ── Spanish Cases ────────────────────────────────────────────────────────────

INSERT INTO cases (id, author_id, title, context, category, relationship_type, duration, option_a, option_b, option_c, is_anonymous, status, response_count, language) VALUES

('c1', 'u1',
 'Mi pareja revisa mi teléfono sin permiso y no sé cómo abordarlo',
 'Llevamos 2 años juntos y la relación en general va bien. Hace un mes descubrí que mi pareja, cuando dejo el teléfono encima de la mesa, lo desbloquea y revisa mis mensajes. No he dicho nada todavía porque no quiero crear un conflicto, pero me siento muy invadido/a. Cuando le pregunté indirectamente si confiaba en mí, dijo que sí. No ha habido ninguna infidelidad ni motivo real de desconfianza por ninguna parte.',
 'TRUST', 'LONG_TERM', '2 años',
 'Hablar directamente y explicarle que invade mi privacidad',
 'Esperar a ver si vuelve a hacerlo y entonces reaccionar',
 'Dejar el teléfono con contraseña y no decir nada',
 false, 'OPEN', 0, 'es'),

('c2', 'u2',
 'Discutimos por el mismo tema cada semana y ninguno cede',
 'Mi pareja (3 años de relación) y yo tenemos un conflicto recurrente: ella quiere que pasemos todos los fines de semana con su familia, yo quiero que alteremos con planes nuestros o con mis amigos. Cada vez que lo saco acabamos discutiendo y ella dice que mi familia no me importa (refiriéndose a la suya). Llevo 6 meses sin decir nada para evitar el conflicto, pero ya estoy agotado.',
 'COMMUNICATION', 'LONG_TERM', '3 años',
 'Proponer una conversación estructurada y llegar a un acuerdo claro',
 'Seguir cediendo para mantener la paz, al menos de momento',
 null,
 false, 'OPEN', 0, 'es'),

('c3', 'u3',
 '¿Debo confesar que sigo enamorado/a de mi ex?',
 'Rompí con mi ex hace 8 meses y empecé a salir con alguien nuevo hace 3. La nueva relación va bien en muchos aspectos, pero sigo pensando en mi ex constantemente. El otro día me lo/la encontré por la calle y sentí que los sentimientos seguían ahí. No sé si lo que siento por mi nueva pareja es real o simplemente comodidad. Mi dilema es si debo ser honesto/a con mi pareja actual o intentar superarlo solo.',
 'TRUST', 'DATING', '3 meses',
 'Ser honesto/a con mi pareja actual sobre lo que siento',
 'Intentar superarlo solo sin decir nada y ver cómo evoluciona',
 'Cortar la relación actual antes de hacer daño',
 true, 'OPEN', 0, 'es'),

('c4', 'u4',
 'Mi pareja quiere mudarse a otra ciudad por trabajo y no sé qué hacer',
 'Llevamos 4 años juntos y estamos muy bien. Le han ofrecido un trabajo increíble en Barcelona (vivimos en Madrid). El contrato es de 2 años. Me ha pedido que me vaya con ella pero yo tengo un trabajo estable aquí y mi familia cercana. No quiero que tome esta decisión pensando solo en mí, pero tampoco quiero perderla. Intentar una relación a distancia de Madrid a Barcelona parece factible pero agotador a largo plazo.',
 'DISTANCE', 'LONG_TERM', '4 años',
 'Irme con ella y buscar trabajo en Barcelona',
 'Intentar la relación a distancia los 2 años y luego ver',
 'Pedirle que renuncie o busque algo en Madrid',
 false, 'OPEN', 0, 'es'),

('c5', 'u5',
 'Descubrí que mi pareja me mintió sobre algo importante del pasado',
 'Llevamos 1 año y medio. Hace dos semanas descubrí (por un amigo en común) que mi pareja tuvo una relación muy seria hace 3 años de la que nunca me habló, y con la que estuvo a punto de casarse. Cuando le pregunté, lo admitió y dijo que no lo mencionó porque "no tenía importancia" y que no quería hablar del pasado. Me siento traicionado/a aunque entiendo que es su historia. No sé si esto es una señal de que hay más cosas ocultas.',
 'TRUST', 'DATING', '18 meses',
 'Tener una conversación profunda y pedirle que sea transparente sobre su pasado',
 'Darle el beneficio de la duda y continuar como si nada',
 'Tomarnos un tiempo separados para pensar',
 false, 'OPEN', 0, 'es'),

('c6', 'u1',
 'Mi ex me pide que volvamos pero estoy empezando algo nuevo',
 'Rompimos hace 5 meses después de 2 años juntos. La ruptura fue mutua y civilizada. Hace un mes empecé a salir con alguien que me gusta mucho (aunque es pronto). Esta semana mi ex me escribe diciéndome que ha cambiado y que quiere intentarlo de nuevo. No le guardo rencor pero tampoco sé si quiero volver. La nueva persona me genera ilusión pero aún es incierto.',
 'BREAKUP', 'DATING', '2 meses',
 'Dar una oportunidad a mi ex, la historia que tenemos vale la pena',
 'Continuar con la nueva persona, no tiene sentido mirar atrás',
 null,
 false, 'RESOLVED', 0, 'es');

-- ── English Cases ────────────────────────────────────────────────────────────

INSERT INTO cases (id, author_id, title, context, category, relationship_type, duration, option_a, option_b, option_c, is_anonymous, status, response_count, language) VALUES

('c7', 'u6',
 'My partner never apologizes after arguments — should I address this?',
 'We have been together for 2 years. Every time we argue, I am always the one who apologizes first, even when I feel I was right. My partner never initiates reconciliation. When I brought this up once, they said "you know I love you" and changed the subject. It is starting to feel exhausting and one-sided. They are kind in many other ways, but this pattern bothers me.',
 'COMMUNICATION', 'LONG_TERM', '2 years',
 'Have a direct conversation explaining how the pattern makes me feel',
 'Stop apologizing first and see what happens',
 'Suggest couples therapy to work on communication together',
 false, 'OPEN', 0, 'en'),

('c8', 'u7',
 'Long distance for 6 months — is it worth it?',
 'My partner got a temporary work assignment abroad for 6 months. We have been together for 3 years and live together. They leave in 3 weeks. We have talked about it and both want to try long distance, but I have seen many couples fail at this. We would be 7 hours apart with limited ability to visit (maybe once every 6-8 weeks). I am unsure if it is realistic.',
 'DISTANCE', 'LONG_TERM', '3 years',
 'Commit fully to long distance with a clear plan and regular calls',
 'Take a break and reconnect when they return',
 null,
 false, 'OPEN', 0, 'en'),

('c9', 'u6',
 'My partner spends way too much time with their ex who is "just a friend"',
 'We have been dating for 8 months. My partner has a close ex they consider a best friend. They meet 2-3 times a week, text daily, and I have met them once briefly. My partner says their friendship predates us and I should trust them. I do trust my partner, but the frequency makes me uncomfortable. I do not want to be controlling but I also do not want to feel like a third wheel.',
 'JEALOUSY', 'DATING', '8 months',
 'Explain my feelings calmly and ask for reasonable boundaries',
 'Accept the situation as-is — trust means not questioning friendships',
 null,
 true, 'OPEN', 0, 'en');

-- ── Responses (from other users, not case authors) ───────────────────────────

-- Responses to c1 (Trust / phone checking)
INSERT INTO responses (id, case_id, author_id, chosen_option, reasoning, past_experience, quality_score) VALUES
('r1a', 'c1', 'u2', 'A',
 'La privacidad es un derecho fundamental en cualquier relación sana. Si tu pareja revisa tu teléfono sin permiso es una señal de desconfianza que necesita abordarse directamente. El silencio solo empeora las cosas. Habla con calma, sin acusaciones, y explica cómo te hace sentir. Una relación donde no puedes dejar tu teléfono en la mesa no es sostenible.',
 'Me pasó algo parecido hace años. Lo ignoré durante meses y al final se convirtió en un problema mucho mayor. Hablarlo a tiempo fue clave.', 2.5),
('r1b', 'c1', 'u3', 'A',
 'Entiendo el miedo al conflicto, pero la opción C es una solución parche que no resuelve nada. Pon contraseña y él/ella se preguntará por qué. El problema real es la desconfianza subyacente. Hablar directamente, con amor pero con claridad, es el único camino que puede sanar esto.',
 null, 1.8),
('r1c', 'c1', 'u4', 'B',
 'Antes de actuar me aseguraría de que no estoy malinterpretando la situación. A veces las personas cogen el teléfono de su pareja por costumbre sin mala intención. Observar si ocurre de nuevo y en qué contexto te dará más información antes de lanzarte a una conversación difícil.',
 null, 1.2);

-- Responses to c2 (Communication / family weekends)
INSERT INTO responses (id, case_id, author_id, chosen_option, reasoning, past_experience, quality_score) VALUES
('r2a', 'c2', 'u1', 'A',
 'El agotamiento que describes es una señal de alarma. Ceder constantemente genera resentimiento y no es sostenible. Una conversación estructurada, quizá eligiendo un momento neutral (no durante un conflicto), donde ambos expreséis vuestras necesidades y busquéis un calendario que funcione para los dos, es lo más constructivo. Podéis llegar a un acuerdo: un fin de semana con su familia, el siguiente libre.',
 'En mi relación anterior tuvimos este mismo conflicto. La solución fue literalmente un calendario compartido. Suena mecánico pero funcionó.',  3.1),
('r2b', 'c2', 'u5', 'A',
 'Lo que describes no es solo un conflicto de agenda, es un problema de límites. Si tu pareja siente que su familia tiene que estar presente siempre, necesita explorar por qué. La opción B solo prolonga el problema. Necesitáis hablar de forma honesta sobre qué esperáis de la relación y del tiempo juntos.',
 null, 2.3);

-- Responses to c4 (Distance / relocation)
INSERT INTO responses (id, case_id, author_id, chosen_option, reasoning, past_experience, quality_score) VALUES
('r4a', 'c4', 'u3', 'B',
 'Madrid-Barcelona son 3 horas en AVE. No es una distancia insalvable. 2 años es un plazo definido y manejable si hay compromiso real de los dos. Antes de tomar una decisión drástica como mudarte o pedirle que rechace el trabajo, daría una oportunidad a la distancia con un plan claro: visitas mínimas una vez al mes, llamadas diarias, y una fecha de reunificación acordada.',
 'Hice distancia Madrid-Londres durante 18 meses. Fue duro pero lo superamos. La clave fue tener siempre claro cuándo nos volvíamos a ver.',  3.4),
('r4b', 'c4', 'u2', 'A',
 'La opción de mudarte es la que más respeta la relación a largo plazo. Los trabajos se pueden encontrar en cualquier ciudad, pero una relación de 4 años con alguien que te importa es más difícil de reemplazar. El miedo al cambio es real, pero 2 años después podrías estar muy arrepentido/a de no haberlo intentado.',
 null, 2.0);

-- Responses to c7 (English / apologies)
INSERT INTO responses (id, case_id, author_id, chosen_option, reasoning, past_experience, quality_score) VALUES
('r7a', 'c7', 'u1', 'A',
 'This is a pattern worth addressing directly, but with care. Choose a calm moment (not after an argument) and use "I" statements: "I feel disconnected when I am always the one who reaches out first after we fight." Avoid framing it as an accusation. The goal is to help them understand the impact, not to blame them.',
 'I had a partner who never apologized. It felt like my feelings did not matter. Addressing it directly changed everything.', 2.8),
('r7b', 'c7', 'u3', 'C',
 'If talking directly has not worked before, a neutral space like therapy can help. A therapist can observe the communication dynamic and give both of you tools. It is not a sign of failure — it is an investment in the relationship.',
 null, 1.9);

-- Responses to c8 (English / long distance)
INSERT INTO responses (id, case_id, author_id, chosen_option, reasoning, past_experience, quality_score) VALUES
('r8a', 'c8', 'u2', 'A',
 'Six months is absolutely doable if you are both committed. The key is structure: set a regular call schedule, plan visits in advance (even if far apart), and agree on what "checking in" looks like for both of you. The worst thing you can do is leave it vague. Also, agree in advance on what happens if one of you struggles — have that conversation before they leave, not during.',
 'Done long distance twice. The ones that worked had clear rules. The one that failed had none.', 3.2),
('r8b', 'c8', 'u5', 'A',
 'Three years together is a strong foundation. Six months with a clear end date is manageable. I would commit fully rather than take a break — "taking a break" rarely preserves a relationship, it usually ends it slowly.',
 null, 2.1);

-- ── Update response counts ────────────────────────────────────────────────────

UPDATE cases SET response_count = (SELECT COUNT(*) FROM responses WHERE case_id = cases.id);

-- ── Update user reputation counts ────────────────────────────────────────────

INSERT INTO user_reputations (user_id, advice_count)
SELECT author_id, COUNT(*)
FROM responses
WHERE author_id IS NOT NULL
GROUP BY author_id
ON CONFLICT (user_id) DO UPDATE SET advice_count = EXCLUDED.advice_count;
