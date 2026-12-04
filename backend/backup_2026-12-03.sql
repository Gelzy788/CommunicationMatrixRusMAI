--
-- PostgreSQL database dump
--

\restrict WQccKHP0c3aEfG1AVlWKXd7e6XiSEjAeSpYS3SfudKv6OQfEQFt9npgjN3QmMDb

-- Dumped from database version 16.15
-- Dumped by pg_dump version 16.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: flyway_schema_history; Type: TABLE; Schema: public; Owner: matrix_user
--

CREATE TABLE public.flyway_schema_history (
    installed_rank integer NOT NULL,
    version character varying(50),
    description character varying(200) NOT NULL,
    type character varying(20) NOT NULL,
    script character varying(1000) NOT NULL,
    checksum integer,
    installed_by character varying(100) NOT NULL,
    installed_on timestamp without time zone DEFAULT now() NOT NULL,
    execution_time integer NOT NULL,
    success boolean NOT NULL
);


ALTER TABLE public.flyway_schema_history OWNER TO matrix_user;

--
-- Name: spring_session; Type: TABLE; Schema: public; Owner: matrix_user
--

CREATE TABLE public.spring_session (
    primary_id character(36) NOT NULL,
    session_id character(36) NOT NULL,
    creation_time bigint NOT NULL,
    last_access_time bigint NOT NULL,
    max_inactive_interval integer NOT NULL,
    expiry_time bigint NOT NULL,
    principal_name character varying(100)
);


ALTER TABLE public.spring_session OWNER TO matrix_user;

--
-- Name: spring_session_attributes; Type: TABLE; Schema: public; Owner: matrix_user
--

CREATE TABLE public.spring_session_attributes (
    session_primary_id character(36) NOT NULL,
    attribute_name character varying(200) NOT NULL,
    attribute_bytes bytea NOT NULL
);


ALTER TABLE public.spring_session_attributes OWNER TO matrix_user;

--
-- Name: tests_results; Type: TABLE; Schema: public; Owner: matrix_user
--

CREATE TABLE public.tests_results (
    test_id bigint NOT NULL,
    child_id bigint NOT NULL,
    test_type character varying(10) NOT NULL,
    test_result jsonb NOT NULL,
    test_completed_at timestamp with time zone NOT NULL,
    CONSTRAINT tests_results_test_type_check CHECK (((test_type)::text = ANY ((ARRAY['matrix'::character varying, 'sensor'::character varying])::text[])))
);


ALTER TABLE public.tests_results OWNER TO matrix_user;

--
-- Name: tests_results_test_id_seq; Type: SEQUENCE; Schema: public; Owner: matrix_user
--

ALTER TABLE public.tests_results ALTER COLUMN test_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.tests_results_test_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: matrix_user
--

CREATE TABLE public.users (
    parent_id bigint NOT NULL,
    user_fullname character varying(100) NOT NULL,
    email character varying(100) NOT NULL,
    hash_password text NOT NULL,
    user_agreement boolean NOT NULL
);


ALTER TABLE public.users OWNER TO matrix_user;

--
-- Name: users_children; Type: TABLE; Schema: public; Owner: matrix_user
--

CREATE TABLE public.users_children (
    child_id bigint NOT NULL,
    parent_id bigint NOT NULL,
    child_name character varying(100) NOT NULL,
    birth_date date NOT NULL
);


ALTER TABLE public.users_children OWNER TO matrix_user;

--
-- Name: users_children_child_id_seq; Type: SEQUENCE; Schema: public; Owner: matrix_user
--

ALTER TABLE public.users_children ALTER COLUMN child_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_children_child_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: users_parent_id_seq; Type: SEQUENCE; Schema: public; Owner: matrix_user
--

ALTER TABLE public.users ALTER COLUMN parent_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_parent_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Data for Name: flyway_schema_history; Type: TABLE DATA; Schema: public; Owner: matrix_user
--

COPY public.flyway_schema_history (installed_rank, version, description, type, script, checksum, installed_by, installed_on, execution_time, success) FROM stdin;
1	1	create initial schema	SQL	V1__create_initial_schema.sql	1915224659	matrix_user	2026-11-12 23:51:22.89809	91	t
\.


--
-- Data for Name: spring_session; Type: TABLE DATA; Schema: public; Owner: matrix_user
--

COPY public.spring_session (primary_id, session_id, creation_time, last_access_time, max_inactive_interval, expiry_time, principal_name) FROM stdin;
\.


--
-- Data for Name: spring_session_attributes; Type: TABLE DATA; Schema: public; Owner: matrix_user
--

COPY public.spring_session_attributes (session_primary_id, attribute_name, attribute_bytes) FROM stdin;
\.


--
-- Data for Name: tests_results; Type: TABLE DATA; Schema: public; Owner: matrix_user
--

COPY public.tests_results (test_id, child_id, test_type, test_result, test_completed_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: matrix_user
--

COPY public.users (parent_id, user_fullname, email, hash_password, user_agreement) FROM stdin;
1	Тест Тестов	test@mail.ru	$2a$10$6yrezdrPwfCRPgoi89v40O1ttgr9Wy8Y5uAOAvtEOm8IEFetWH4Qa	t
2	Тайлер Дёрдон	test2@mail.ru	$2a$10$V4vRP0mfbrR8/tzT6DwNs.714eeOziqan8WZJWtJWR.rduIVre0hi	t
\.


--
-- Data for Name: users_children; Type: TABLE DATA; Schema: public; Owner: matrix_user
--

COPY public.users_children (child_id, parent_id, child_name, birth_date) FROM stdin;
2	1	Тест Тестов Тестович	1800-05-14
3	2	Тайле Дёрдон Старший	2022-05-15
\.


--
-- Name: tests_results_test_id_seq; Type: SEQUENCE SET; Schema: public; Owner: matrix_user
--

SELECT pg_catalog.setval('public.tests_results_test_id_seq', 1, false);


--
-- Name: users_children_child_id_seq; Type: SEQUENCE SET; Schema: public; Owner: matrix_user
--

SELECT pg_catalog.setval('public.users_children_child_id_seq', 3, true);


--
-- Name: users_parent_id_seq; Type: SEQUENCE SET; Schema: public; Owner: matrix_user
--

SELECT pg_catalog.setval('public.users_parent_id_seq', 2, true);


--
-- Name: flyway_schema_history flyway_schema_history_pk; Type: CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.flyway_schema_history
    ADD CONSTRAINT flyway_schema_history_pk PRIMARY KEY (installed_rank);


--
-- Name: spring_session_attributes spring_session_attributes_pk; Type: CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.spring_session_attributes
    ADD CONSTRAINT spring_session_attributes_pk PRIMARY KEY (session_primary_id, attribute_name);


--
-- Name: spring_session spring_session_pk; Type: CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.spring_session
    ADD CONSTRAINT spring_session_pk PRIMARY KEY (primary_id);


--
-- Name: tests_results tests_results_pkey; Type: CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.tests_results
    ADD CONSTRAINT tests_results_pkey PRIMARY KEY (test_id);


--
-- Name: users_children users_children_pkey; Type: CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.users_children
    ADD CONSTRAINT users_children_pkey PRIMARY KEY (child_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (parent_id);


--
-- Name: flyway_schema_history_s_idx; Type: INDEX; Schema: public; Owner: matrix_user
--

CREATE INDEX flyway_schema_history_s_idx ON public.flyway_schema_history USING btree (success);


--
-- Name: idx_children_parent_id; Type: INDEX; Schema: public; Owner: matrix_user
--

CREATE INDEX idx_children_parent_id ON public.users_children USING btree (parent_id);


--
-- Name: idx_tests_child_date; Type: INDEX; Schema: public; Owner: matrix_user
--

CREATE INDEX idx_tests_child_date ON public.tests_results USING btree (child_id, test_completed_at DESC);


--
-- Name: spring_session_ix1; Type: INDEX; Schema: public; Owner: matrix_user
--

CREATE UNIQUE INDEX spring_session_ix1 ON public.spring_session USING btree (session_id);


--
-- Name: spring_session_ix2; Type: INDEX; Schema: public; Owner: matrix_user
--

CREATE INDEX spring_session_ix2 ON public.spring_session USING btree (expiry_time);


--
-- Name: spring_session_ix3; Type: INDEX; Schema: public; Owner: matrix_user
--

CREATE INDEX spring_session_ix3 ON public.spring_session USING btree (principal_name);


--
-- Name: spring_session_attributes spring_session_attributes_fk; Type: FK CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.spring_session_attributes
    ADD CONSTRAINT spring_session_attributes_fk FOREIGN KEY (session_primary_id) REFERENCES public.spring_session(primary_id) ON DELETE CASCADE;


--
-- Name: tests_results tests_results_child_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.tests_results
    ADD CONSTRAINT tests_results_child_id_fkey FOREIGN KEY (child_id) REFERENCES public.users_children(child_id) ON DELETE CASCADE;


--
-- Name: users_children users_children_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: matrix_user
--

ALTER TABLE ONLY public.users_children
    ADD CONSTRAINT users_children_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.users(parent_id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict WQccKHP0c3aEfG1AVlWKXd7e6XiSEjAeSpYS3SfudKv6OQfEQFt9npgjN3QmMDb

