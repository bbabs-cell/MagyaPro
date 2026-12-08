-- Ferme l'API publique de Supabase sur les tables de l'application.
--
-- Supabase expose le schéma `public` par une API REST, accessible avec sa
-- clé « publique » (faite pour être distribuée). Les tables créées par les
-- migrations n'avaient pas de RLS et laissaient tous les droits aux rôles
-- `anon` et `authenticated` : comptes, sessions, commandes, clients et
-- paiements étaient lisibles et modifiables par n'importe qui, sans passer
-- par l'application. Constaté et corrigé en production le 2026-12-07.
--
-- L'application ne se sert pas de ces rôles : elle se connecte en
-- propriétaire des tables, qui contourne la RLS. Activer la RLS sans aucune
-- règle revient donc à tout refuser à l'API publique, sans rien changer pour
-- le site. Les droits sont aussi retirés, et ne seront pas accordés aux
-- tables créées plus tard.
--
-- Hors Supabase (base locale, tests), les rôles `anon` et `authenticated`
-- n'existent pas : seule la RLS est activée, ce qui est sans effet pour le
-- propriétaire des tables. Rejouable sans risque.

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p') AND NOT c.relrowsecurity
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.relname);
  END LOOP;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
     AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
    REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated;
    EXECUTE format(
      'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated',
      current_user
    );
    EXECUTE format(
      'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated',
      current_user
    );
  END IF;
END $$;
