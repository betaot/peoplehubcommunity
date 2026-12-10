CREATE TYPE public.app_role AS ENUM ('rh');
CREATE TABLE public.user_roles (user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, PRIMARY KEY (user_id, role));
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE POLICY roles_own_read ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.notices (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK (length(title) BETWEEN 1 AND 150), body text NOT NULL CHECK (length(body) BETWEEN 1 AND 2000), type text NOT NULL DEFAULT 'Comunicado' CHECK (type IN ('Comunicado','Evento','Prazo','Campanha','Material')), pinned boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY notices_read ON public.notices FOR SELECT TO authenticated USING (true);
CREATE POLICY notices_insert ON public.notices FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'rh')));
CREATE POLICY notices_update ON public.notices FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'rh'))) WITH CHECK ((select public.has_role((select auth.uid()), 'rh')));
CREATE POLICY notices_delete ON public.notices FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'rh')));

CREATE TABLE public.achievements (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE, author_name text NOT NULL DEFAULT '' CHECK (length(author_name) <= 100), team text NOT NULL DEFAULT '' CHECK (length(team) <= 100), text text NOT NULL CHECK (length(text) BETWEEN 1 AND 1000), created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX ON public.achievements (author_id);
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY ach_read ON public.achievements FOR SELECT TO authenticated USING (true);
CREATE POLICY ach_insert ON public.achievements FOR INSERT TO authenticated WITH CHECK (author_id = (select auth.uid()));
CREATE POLICY ach_delete ON public.achievements FOR DELETE TO authenticated USING (author_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'rh')));
CREATE TABLE public.achievement_likes (achievement_id uuid NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE, user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, PRIMARY KEY (achievement_id, user_id));
CREATE INDEX ON public.achievement_likes (user_id);
ALTER TABLE public.achievement_likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY likes_read ON public.achievement_likes FOR SELECT TO authenticated USING (true);
CREATE POLICY likes_insert ON public.achievement_likes FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY likes_delete ON public.achievement_likes FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.suggestions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL, author_name text NOT NULL DEFAULT '' CHECK (length(author_name) <= 100), anonymous boolean NOT NULL DEFAULT true, category text NOT NULL CHECK (category IN ('Trabalho','Convivência','Bem-estar','Estrutura')), text text NOT NULL CHECK (length(text) BETWEEN 5 AND 800), status text NOT NULL DEFAULT 'Recebida' CHECK (status IN ('Recebida','Em análise','Implementada')), created_at timestamptz NOT NULL DEFAULT now(), CHECK (NOT anonymous OR (author_id IS NULL AND author_name = '')));
CREATE INDEX ON public.suggestions (author_id);
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY sug_read ON public.suggestions FOR SELECT TO authenticated USING (true);
CREATE POLICY sug_insert ON public.suggestions FOR INSERT TO authenticated WITH CHECK (status = 'Recebida' AND ((anonymous AND author_id IS NULL) OR (NOT anonymous AND author_id = (select auth.uid()))));
CREATE POLICY sug_update ON public.suggestions FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'rh'))) WITH CHECK ((select public.has_role((select auth.uid()), 'rh')));
CREATE TABLE public.suggestion_votes (suggestion_id uuid NOT NULL REFERENCES public.suggestions(id) ON DELETE CASCADE, user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, PRIMARY KEY (suggestion_id, user_id));
CREATE INDEX ON public.suggestion_votes (user_id);
ALTER TABLE public.suggestion_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY votes_read ON public.suggestion_votes FOR SELECT TO authenticated USING (true);
CREATE POLICY votes_insert ON public.suggestion_votes FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY votes_delete ON public.suggestion_votes FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.care_requests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, specialist text NOT NULL CHECK (length(specialist) <= 100), preferred_time text NOT NULL DEFAULT '' CHECK (length(preferred_time) <= 100), note text NOT NULL DEFAULT '' CHECK (length(note) <= 800), status text NOT NULL DEFAULT 'Aguardando confirmação' CHECK (status IN ('Aguardando confirmação','Confirmado','Concluído','Cancelado')), created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX ON public.care_requests (user_id, created_at DESC);
ALTER TABLE public.care_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY care_read ON public.care_requests FOR SELECT TO authenticated USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'rh')));
CREATE POLICY care_insert ON public.care_requests FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND status = 'Aguardando confirmação');
CREATE POLICY care_update ON public.care_requests FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'rh'))) WITH CHECK ((select public.has_role((select auth.uid()), 'rh')));

CREATE OR REPLACE FUNCTION public.evaluation_summary() RETURNS TABLE (month text, responses bigint, avg_scores numeric[], avg_peer numeric) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'rh') THEN RAISE EXCEPTION 'forbidden'; END IF;
  RETURN QUERY SELECT e.month, count(*)::bigint,
    ARRAY(SELECT round(avg(e2.scores[i]),1) FROM public.anonymous_evaluations e2, generate_subscripts(e2.scores,1) i WHERE e2.month = e.month GROUP BY i ORDER BY i),
    round(avg(e.peer_score),1)
  FROM public.anonymous_evaluations e GROUP BY e.month HAVING count(*) >= 3 ORDER BY e.month DESC;
END $$;
REVOKE EXECUTE ON FUNCTION public.evaluation_summary() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.evaluation_summary() TO authenticated;

INSERT INTO public.notices (title, body, type, pinned, created_at) VALUES
('Novo modelo de trabalho híbrido','A partir do próximo mês, as equipes administrativas terão 3 dias presenciais e 2 remotos. Confira a política completa na Biblioteca.','Comunicado',true, now() - interval '1 day'),
('Semana da Saúde Mental','Palestras, rodas de conversa e atendimento com psicólogos durante toda a semana. Participe!','Campanha',false, now() - interval '2 days'),
('Entrega da autoavaliação semestral','O prazo para envio da autoavaliação encerra na sexta-feira. Acesse a aba Avaliação.','Prazo',false, now() - interval '3 days'),
('Confraternização de fim de ano','Reserve a data! Local e programação serão divulgados em breve.','Evento',false, now() - interval '5 days');
INSERT INTO public.achievements (author_name, team, text, created_at) VALUES
('Equipe Financeiro','Financeiro','Fechamos o trimestre com todas as conciliações em dia! 🎉', now() - interval '1 day'),
('Equipe RH','RH','Integramos 12 jovens aprendizes neste mês com 100% de presença no onboarding.', now() - interval '3 days');
INSERT INTO public.suggestions (category, text, status, created_at) VALUES
('Bem-estar','Pausas guiadas de alongamento no meio da tarde.','Em análise', now() - interval '4 days'),
('Estrutura','Mais tomadas e suportes de notebook nas salas de reunião.','Recebida', now() - interval '2 days'),
('Convivência','Café da manhã mensal entre equipes para integração.','Implementada', now() - interval '20 days');