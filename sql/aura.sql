-- Aura HR · esquema de base de datos (MySQL 5.7+ / MariaDB 10.3+)
-- Importar una sola vez en phpMyAdmin (hPanel → Bases de datos → phpMyAdmin → Importar).
-- Después abre https://TU-DOMINIO/api/install.php para crear el superadministrador.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS companies (
  id                    VARCHAR(40)  NOT NULL PRIMARY KEY,
  name                  VARCHAR(160) NOT NULL,
  slug                  VARCHAR(160) NOT NULL UNIQUE,
  industry              VARCHAR(160) NOT NULL DEFAULT '',
  plan                  VARCHAR(80)  NOT NULL DEFAULT 'Plan Corporativo',
  total_employees       INT          NOT NULL DEFAULT 0,
  departments           TEXT         NOT NULL,
  sedes                 TEXT         NOT NULL,
  modalidades           TEXT         NOT NULL,
  turnos                TEXT         NOT NULL,
  hide_small_depts      TINYINT(1)   NOT NULL DEFAULT 1,
  min_anonymity         INT          NOT NULL DEFAULT 5,
  token_expiration_days INT          NOT NULL DEFAULT 14,
  email_sender          VARCHAR(160) NOT NULL DEFAULT '',
  sha_hash_enabled      TINYINT(1)   NOT NULL DEFAULT 1,
  access_status         VARCHAR(20)  NOT NULL DEFAULT 'active',
  access_expires_at     DATE         NOT NULL,
  public_token          CHAR(32)     NOT NULL UNIQUE,
  created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id                   VARCHAR(40)  NOT NULL PRIMARY KEY,
  company_id           VARCHAR(40)  NULL,
  name                 VARCHAR(160) NOT NULL,
  email                VARCHAR(190) NOT NULL UNIQUE,
  phone                VARCHAR(40)  NOT NULL DEFAULT '',
  password_hash        VARCHAR(255) NOT NULL,
  role                 VARCHAR(20)  NOT NULL,           -- superadmin | company_admin | company_viewer
  status               VARCHAR(20)  NOT NULL DEFAULT 'active',
  must_change_password TINYINT(1)   NOT NULL DEFAULT 1,
  created_at           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login           DATETIME     NULL,
  KEY idx_users_company (company_id),
  CONSTRAINT fk_users_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- company_id NULL = plantilla que usan las empresas sin encuesta propia
CREATE TABLE IF NOT EXISTS surveys (
  id          VARCHAR(40) NOT NULL PRIMARY KEY,
  company_id  VARCHAR(40) NULL UNIQUE,
  data        MEDIUMTEXT  NOT NULL,
  updated_at  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_surveys_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Respuestas anónimas: sin usuario, sin IP, solo la fecha (sin hora)
CREATE TABLE IF NOT EXISTS responses (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  company_id   VARCHAR(40)  NOT NULL,
  survey_id    VARCHAR(40)  NOT NULL,
  department   VARCHAR(120) NOT NULL,
  tenure       VARCHAR(60)  NOT NULL DEFAULT '',
  sede         VARCHAR(120) NOT NULL DEFAULT '',
  modalidad    VARCHAR(60)  NOT NULL DEFAULT '',
  edad         VARCHAR(60)  NOT NULL DEFAULT '',
  turno        VARCHAR(120) NOT NULL DEFAULT '',
  answers      MEDIUMTEXT   NOT NULL,
  score        TINYINT UNSIGNED NOT NULL,
  enps         TINYINT NULL,
  submitted_on DATE         NOT NULL,
  KEY idx_resp_company (company_id, department),
  CONSTRAINT fk_resp_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  company_id  VARCHAR(40)  NULL,
  user_label  VARCHAR(200) NOT NULL,
  role        VARCHAR(40)  NOT NULL,
  action      TEXT         NOT NULL,
  status      VARCHAR(20)  NOT NULL DEFAULT 'info',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_audit_company (company_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Límite de intentos (login y envíos). La clave es un hash, no guarda IPs en claro.
CREATE TABLE IF NOT EXISTS rate_limits (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  k           CHAR(64)  NOT NULL,
  created_at  DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_rate (k, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Plantilla de encuesta (8 preguntas, 4 dimensiones)
INSERT IGNORE INTO surveys (id, company_id, data) VALUES ('tpl', NULL, '{"id":"tpl","title":"Evaluación Integral de Clima, Movilidad y Sostenibilidad 2026","companyId":"","description":"Diagnóstico corporativo ponderado con dimensiones de Medio Ambiente, Puntualidad/Movilidad, Clima Laboral y Liderazgo. 100% anónimo para los colaboradores.","status":"active","revisionDate":"08 Sep 2026","estimatedMinutes":4,"anonymityThreshold":5,"targetAudience":"all","targetDepartments":[],"minTenureDays":15,"totalInvited":0,"totalAnswered":0,"reminderDays":[5,10],"dimensionsConfig":[{"id":"medio_ambiente","name":"Medio Ambiente & Sostenibilidad","color":"#10B981","subdimensions":[{"id":"reciclaje","name":"Reciclaje & Manejo de Residuos","description":"Puntos limpios, separación de residuos y reducción de plásticos"},{"id":"eficiencia_energetica","name":"Eficiencia Energética & Huella Verde","description":"Ahorro de energía, papel y uso responsable de recursos"}]},{"id":"puntualidad_movilidad","name":"Puntualidad & Movilidad Laboral","color":"#D9531E","subdimensions":[{"id":"recorrido","name":"Recorrido & Tiempos de Traslado","description":"Rutas, conectividad vial y puntualidad en el arribo"},{"id":"movilizacion_propia","name":"Movilización Propia & Transporte","description":"Transporte corporativo, estacionamiento y facilidades para vehículos propios"}]},{"id":"clima_pertenencia","name":"Clima & Pertenencia","color":"#3B82F6","subdimensions":[{"id":"relaciones_equipo","name":"Relaciones de Equipo & Respeto","description":"Compañerismo, empatía y convivencia armónica"},{"id":"reconocimiento_orgullo","name":"Reconocimiento & Orgullo","description":"Sentido de pertenencia y eNPS laboral"}]},{"id":"liderazgo_apoyo","name":"Liderazgo & Gestión","color":"#8B5CF6","subdimensions":[{"id":"comunicacion_lider","name":"Comunicación y Claridad Directiva","description":"Objetivos claros, feedback continuo y escucha activa"},{"id":"soporte_recursos","name":"Soporte y Recursos Operativos","description":"Herramientas de trabajo y respaldo en contingencias"}]}],"questions":[{"id":"q-env-1","number":"01","title":"¿La empresa cuenta con puntos limpios adecuados y promueve activamente el reciclaje y separación de residuos?","subtitle":"Evalúa la disponibilidad de contenedores diferenciados y cultura de reducción de plásticos en tu área.","type":"likert_5","dimension":"medio_ambiente","subdimension":"reciclaje","required":true,"weight":1.5},{"id":"q-env-2","number":"02","title":"¿Consideras que en tu lugar de trabajo se fomenta el uso responsable de la energía eléctrica, agua y papel?","subtitle":"Mide el compromiso tangible de la organización con la huella ecológica y sustentabilidad.","type":"likert_5","dimension":"medio_ambiente","subdimension":"eficiencia_energetica","required":true,"weight":1},{"id":"q-mov-1","number":"03","title":"¿El tiempo de traslado y las rutas habituales hacia tu sede o ruta asignada te permiten llegar puntualmente?","subtitle":"Evalúa la accesibilidad de las vías, tráfico cotidiano y previsibilidad de los tiempos de llegada.","type":"likert_5","dimension":"puntualidad_movilidad","subdimension":"recorrido","required":true,"weight":1.5},{"id":"q-mov-2","number":"04","title":"¿Cuentas con facilidades adecuadas para tu traslado diario (buses corporativos, estacionamiento seguro o facilidades para movilización propia)?","subtitle":"Considera tanto transporte público, privado como unidades provistas por la empresa.","type":"likert_5","dimension":"puntualidad_movilidad","subdimension":"movilizacion_propia","required":true,"weight":2},{"id":"q-cli-1","number":"05","title":"¿Sientes que en tu equipo de trabajo prevalece el respeto mutuo, compañerismo y apoyo sincero ante momentos de alta carga?","subtitle":"Califica la calidad de la convivencia diaria entre compañeros.","type":"likert_5","dimension":"clima_pertenencia","subdimension":"relaciones_equipo","required":true,"weight":1.5},{"id":"q-cli-2","number":"06","title":"¿Qué tan probable es que recomiendes a esta empresa como un excelente lugar para trabajar a un amigo o colega?","subtitle":"Puntúa de 0 (Nada probable) a 10 (Totalmente probable) para computar el eNPS organizacional.","type":"enps_11","dimension":"clima_pertenencia","subdimension":"reconocimiento_orgullo","required":true,"weight":2},{"id":"q-lid-1","number":"07","title":"¿Tu líder directo comunica los objetivos con claridad y te brinda retroalimentación constructiva?","subtitle":"Evalúa la frecuencia y calidad del diálogo con tu jefatura directa.","type":"likert_5","dimension":"liderazgo_apoyo","subdimension":"comunicacion_lider","required":true,"weight":1.5},{"id":"q-lid-2","number":"08","title":"Comentarios o propuestas de mejora en movilidad, sustentabilidad o clima laboral","subtitle":"Tus comentarios son 100% anónimos y permiten sugerir soluciones directas a la gerencia.","type":"open_text","dimension":"liderazgo_apoyo","subdimension":"soporte_recursos","required":false,"weight":1}]}');
