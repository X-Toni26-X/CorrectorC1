-- Permisos explícitos para los roles de la API.
-- Los proyectos nuevos de Supabase ya no conceden privilegios por defecto a
-- anon/authenticated sobre las tablas nuevas de "public": sin estos GRANT,
-- cualquier consulta falla con "permission denied". RLS sigue limitando las filas.

grant usage on schema public to anon, authenticated, service_role;

-- Servidor (service role): webhook de Stripe, contador, banco de preguntas, borrado de cuenta.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Usuarios autenticados: solo lo que la app necesita (las políticas RLS filtran por usuario).
grant select on public.profiles to authenticated;
grant update (variety, certifier, ui_language) on public.profiles to authenticated;
grant select, insert on public.tasks to authenticated;
grant select, insert on public.submissions to authenticated;
grant select, insert on public.grammar_answers to authenticated;
grant select on public.grammar_questions to authenticated;

-- anon no tiene acceso a ninguna tabla.

-- Endurecimiento: privilegios que los roles de la API no necesitan.
revoke truncate, references, trigger on all tables in schema public from anon, authenticated;
