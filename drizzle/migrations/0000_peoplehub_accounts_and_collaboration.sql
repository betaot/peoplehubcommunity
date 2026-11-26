CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, display_name text NOT NULL DEFAULT '' CHECK (length(display_name)<=100), job_title text NOT NULL DEFAULT '' CHECK(length(job_title)<=100), team text NOT NULL DEFAULT '' CHECK(length(team)<=100));
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_own ON public.profiles FOR ALL TO authenticated USING(id=auth.uid()) WITH CHECK(id=auth.uid());
CREATE FUNCTION public.create_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN INSERT INTO public.profiles(id,display_name) VALUES(NEW.id,left(coalesce(NEW.raw_user_meta_data->>'display_name',NEW.raw_user_meta_data->>'name',''),100)); RETURN NEW; END; $$;
CREATE TRIGGER on_peoplehub_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_profile();
CREATE TABLE public.user_state (user_id uuid NOT NULL, key text NOT NULL CHECK(length(key)<=80), value jsonb NOT NULL, PRIMARY KEY(user_id,key));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.user_state TO authenticated;
GRANT ALL ON public.user_state TO service_role;
ALTER TABLE public.user_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY state_own ON public.user_state FOR ALL TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE TABLE public.shared_collections (key text PRIMARY KEY CHECK(key IN ('notices','achievements','suggestions')), value jsonb NOT NULL CHECK(jsonb_typeof(value)='array'));
GRANT SELECT,UPDATE ON public.shared_collections TO authenticated;
GRANT ALL ON public.shared_collections TO service_role;
ALTER TABLE public.shared_collections ENABLE ROW LEVEL SECURITY;
CREATE POLICY collaborative_read ON public.shared_collections FOR SELECT TO authenticated USING(true);
CREATE POLICY collaborative_update ON public.shared_collections FOR UPDATE TO authenticated USING(true) WITH CHECK(true);
INSERT INTO public.shared_collections(key,value) VALUES
('notices','[{"id":"n1","title":"Novo modelo de trabalho híbrido","body":"A partir do próximo mês, as equipes administrativas terão 3 dias presenciais e 2 remotos. Confira a política completa na Biblioteca.","type":"Comunicado","date":"2026-11-25","pinned":true},{"id":"n2","title":"Semana da Saúde Mental","body":"Palestras, rodas de conversa e atendimento com psicólogos durante toda a semana. Participe!","type":"Campanha","date":"2026-11-24"},{"id":"n3","title":"Entrega da autoavaliação semestral","body":"O prazo para envio da autoavaliação encerra na sexta-feira. Acesse a aba Avaliação.","type":"Prazo","date":"2026-11-23"},{"id":"n4","title":"Confraternização de fim de ano","body":"Reserve a data! Local e programação serão divulgados em breve.","type":"Evento","date":"2026-11-21"},{"id":"n5","title":"Guia de ergonomia no home office","body":"Material de apoio com dicas de postura e organização do espaço de trabalho.","type":"Material","date":"2026-11-20"}]'),
('achievements','[{"id":"a1","author":"Camile Ferreira","team":"Atendimento","text":"Batemos 98% de satisfação dos clientes neste trimestre! Obrigada, time 💚","date":"2026-11-25","likes":24},{"id":"a2","author":"Ian Cassundé","team":"Tecnologia","text":"Concluímos a migração do sistema interno sem nenhuma parada. Orgulho da equipe!","date":"2026-11-23","likes":17},{"id":"a3","author":"Lorena Evelin","team":"Logística","text":"Completei minha certificação em gestão de projetos 🎓","date":"2026-11-22","likes":31}]'),
('suggestions','[{"id":"s1","category":"Bem-estar","text":"Ter uma sala de descompressão com puffs e plantas.","anonymous":true,"date":"2026-11-24","votes":12,"status":"Em análise"},{"id":"s2","category":"Trabalho","text":"Reuniões semanais curtas entre setores para alinhar prioridades.","anonymous":false,"author":"Giulyana B.","date":"2026-11-20","votes":8,"status":"Implementada"}]');
CREATE TABLE public.evaluation_receipts (user_id uuid NOT NULL, month text NOT NULL, PRIMARY KEY(user_id,month));
GRANT SELECT ON public.evaluation_receipts TO authenticated;
GRANT ALL ON public.evaluation_receipts TO service_role;
ALTER TABLE public.evaluation_receipts ENABLE ROW LEVEL SECURITY;
CREATE POLICY receipt_own ON public.evaluation_receipts FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE TABLE public.anonymous_evaluations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), month text NOT NULL, scores integer[] NOT NULL CHECK(array_length(scores,1)=6 AND scores <@ ARRAY[1,2,3,4,5]), peer text NOT NULL, peer_score integer NOT NULL CHECK(peer_score BETWEEN 1 AND 5), comment text NOT NULL DEFAULT '' CHECK(length(comment)<=2000));
GRANT ALL ON public.anonymous_evaluations TO service_role;
ALTER TABLE public.anonymous_evaluations ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.submit_evaluation(p_month text,p_scores integer[],p_peer text,p_peer_score integer,p_comment text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Login necessário'; END IF; IF p_month <> to_char(now() AT TIME ZONE 'America/Sao_Paulo','YYYY-MM') THEN RAISE EXCEPTION 'Mês inválido'; END IF; INSERT INTO public.evaluation_receipts(user_id,month) VALUES(auth.uid(),p_month); INSERT INTO public.anonymous_evaluations(month,scores,peer,peer_score,comment) VALUES(p_month,p_scores,p_peer,p_peer_score,p_comment); END; $$;
REVOKE ALL ON FUNCTION public.submit_evaluation(text,integer[],text,integer,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_evaluation(text,integer[],text,integer,text) TO authenticated;