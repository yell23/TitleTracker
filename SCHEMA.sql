-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE user_role AS ENUM ('super_admin', 'lawyer', 'staff', 'client');

CREATE TYPE service_type AS ENUM (
  'land_title_transfer',
  'deed_of_sale',
  'estate_settlement',
  'tax_declaration_transfer',
  'affidavit_processing',
  'notarial_services',
  'land_registration'
);

CREATE TYPE service_status AS ENUM (
  'pending',
  'in_progress',
  'on_hold',
  'completed',
  'cancelled',
  'delayed'
);

CREATE TYPE stage_status AS ENUM ('pending', 'active', 'completed', 'skipped');

CREATE TYPE notification_type AS ENUM (
  'status_update',
  'appointment_reminder',
  'document_uploaded',
  'payment_reminder',
  'missing_requirement',
  'general'
);

CREATE TYPE appointment_status AS ENUM ('scheduled', 'completed', 'cancelled', 'rescheduled');

CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'partial', 'overdue', 'waived');

-- ============================================
-- PROFILES
-- ============================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'client',
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  notification_prefs JSONB DEFAULT '{"stage_update": true, "new_client": true, "payment": true, "appointment": true}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_email ON profiles(email);

-- ============================================
-- SERVICES
-- ============================================

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_number TEXT UNIQUE NOT NULL,
  client_id UUID NOT NULL REFERENCES profiles(id),
  assigned_lawyer_id UUID REFERENCES profiles(id),
  assigned_staff_id UUID REFERENCES profiles(id),
  service_type service_type NOT NULL,
  status service_status DEFAULT 'pending',
  title TEXT NOT NULL,
  description TEXT,
  property_address TEXT,
  estimated_completion DATE,
  actual_completion DATE,
  total_amount DECIMAL(12, 2) DEFAULT 0,
  notes TEXT,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_services_client ON services(client_id);
CREATE INDEX idx_services_status ON services(status);
CREATE INDEX idx_services_tracking ON services(tracking_number);
CREATE INDEX idx_services_type ON services(service_type);

-- Auto-generate tracking number
CREATE OR REPLACE FUNCTION generate_tracking_number()
RETURNS TEXT AS $$
DECLARE
  result TEXT;
BEGIN
  result := 'TT-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 999999)::TEXT, 6, '0');
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- SERVICE STAGES
-- ============================================

CREATE TABLE service_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  stage_order INT NOT NULL,
  stage_name TEXT NOT NULL,
  description TEXT,
  status stage_status DEFAULT 'pending',
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  completed_by UUID REFERENCES profiles(id),
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_stages_service ON service_stages(service_id);
CREATE INDEX idx_stages_status ON service_stages(status);

-- ============================================
-- TRACKING HISTORY
-- ============================================

CREATE TABLE tracking_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  changed_by UUID NOT NULL REFERENCES profiles(id),
  action TEXT NOT NULL,
  old_value JSONB,
  new_value JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tracking_service ON tracking_history(service_id);
CREATE INDEX idx_tracking_created ON tracking_history(created_at DESC);

-- ============================================
-- DOCUMENTS
-- ============================================

CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID REFERENCES services(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES profiles(id),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size BIGINT,
  file_type TEXT,
  category TEXT,
  description TEXT,
  is_public BOOLEAN DEFAULT false,
  submission_status TEXT DEFAULT 'pending' CHECK (submission_status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_documents_service ON documents(service_id);
CREATE INDEX idx_documents_uploader ON documents(uploaded_by);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id),
  type notification_type DEFAULT 'general',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- ============================================
-- APPOINTMENTS
-- ============================================

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID REFERENCES services(id),
  client_id UUID NOT NULL REFERENCES profiles(id),
  staff_id UUID REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT,
  appointment_date TIMESTAMPTZ NOT NULL,
  duration_minutes INT DEFAULT 60,
  location TEXT,
  status appointment_status DEFAULT 'scheduled',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_service ON appointments(service_id);

-- ============================================
-- CHATS
-- ============================================

CREATE TABLE chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id),
  message TEXT NOT NULL,
  attachment_url TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_chats_service ON chats(service_id);
CREATE INDEX idx_chats_sender ON chats(sender_id);
CREATE INDEX idx_chats_created ON chats(created_at ASC);

-- ============================================
-- PAYMENTS
-- ============================================

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES profiles(id),
  amount DECIMAL(12, 2) NOT NULL,
  status payment_status DEFAULT 'pending',
  payment_method TEXT,
  reference_number TEXT,
  payment_date TIMESTAMPTZ,
  due_date DATE,
  notes TEXT,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_service ON payments(service_id);
CREATE INDEX idx_payments_client ON payments(client_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================
-- AUDIT LOGS
-- ============================================

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  table_name TEXT,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- ============================================
-- OFFICE SETTINGS
-- ============================================

CREATE TABLE office_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  updated_by UUID REFERENCES profiles(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO office_settings (key, value) VALUES
('office_name', 'TitleTrack Law Office'),
('office_address', '2F Dela Cruz Building, Espana Blvd., Manila'),
('office_phone', '+63 2 8XXX XXXX'),
('office_email', 'info@titletrack.ph'),
('business_hours_open', '08:00'),
('business_hours_close', '17:00');

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracking_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE office_settings ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION get_user_role(user_id UUID)
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = user_id;
$$ LANGUAGE sql SECURITY DEFINER SET search_path = public;

-- PROFILES policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Staff and above can view all profiles"
  ON profiles FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can manage all profiles"
  ON profiles FOR ALL USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer')
  );

-- SERVICES policies
CREATE POLICY "Public tracking lookup select"
  ON services FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Clients can view own services"
  ON services FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Staff and above can manage services"
  ON services FOR ALL USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );

-- NOTIFICATIONS policies
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Staff can insert notifications"
  ON notifications FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );

-- DOCUMENTS policies
CREATE POLICY "Clients can view their service documents"
  ON documents FOR SELECT USING (
    service_id IN (SELECT id FROM services WHERE client_id = auth.uid())
    OR is_public = true
  );
CREATE POLICY "Staff can view all documents"
  ON documents FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Staff can upload documents"
  ON documents FOR INSERT WITH CHECK (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
    OR auth.uid() = uploaded_by
  );
CREATE POLICY "Staff can update documents"
  ON documents FOR UPDATE USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE USING (
    auth.uid() = uploaded_by
    OR get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );

-- CHATS policies
CREATE POLICY "Service participants can view chats"
  ON chats FOR SELECT USING (
    service_id IN (SELECT id FROM services WHERE client_id = auth.uid())
    OR get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Service participants can insert chats"
  ON chats FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND (
      service_id IN (SELECT id FROM services WHERE client_id = auth.uid())
      OR get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
    )
  );

-- PAYMENTS policies
CREATE POLICY "Clients can view own payments"
  ON payments FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Staff can view all payments"
  ON payments FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Staff can manage all payments"
  ON payments FOR ALL USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );

-- OFFICE SETTINGS policies
CREATE POLICY "Authenticated can read settings"
  ON office_settings FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Super admin can update settings"
  ON office_settings FOR ALL USING (
    get_user_role(auth.uid()) = 'super_admin'
  );

-- SERVICE_STAGES policies
CREATE POLICY "Public stages lookup select"
  ON service_stages FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Clients can view stages of their own services"
  ON service_stages FOR SELECT USING (
    service_id IN (SELECT id FROM services WHERE client_id = auth.uid())
  );
CREATE POLICY "Staff can view all service stages"
  ON service_stages FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Staff can manage service stages"
  ON service_stages FOR ALL USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );

-- APPOINTMENTS policies
CREATE POLICY "Clients can view own appointments"
  ON appointments FOR SELECT USING (auth.uid() = client_id);
CREATE POLICY "Staff can view all appointments"
  ON appointments FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Staff and client can manage appointments"
  ON appointments FOR ALL USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
    OR auth.uid() = client_id
  );

-- TRACKING_HISTORY policies
CREATE POLICY "Clients can view tracking history of their own services"
  ON tracking_history FOR SELECT USING (
    service_id IN (SELECT id FROM services WHERE client_id = auth.uid())
  );
CREATE POLICY "Staff can view all tracking history"
  ON tracking_history FOR SELECT USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );
CREATE POLICY "Staff can manage tracking history"
  ON tracking_history FOR ALL USING (
    get_user_role(auth.uid()) IN ('super_admin', 'lawyer', 'staff')
  );

-- AUDIT_LOGS policies
CREATE POLICY "Super admin can view audit logs"
  ON audit_logs FOR SELECT USING (
    get_user_role(auth.uid()) = 'super_admin'
  );
CREATE POLICY "Authenticated users can insert audit logs"
  ON audit_logs FOR INSERT WITH CHECK (
    auth.role() = 'authenticated'
  );

-- ============================================
-- ENABLE REALTIME
-- ============================================

ALTER PUBLICATION supabase_realtime ADD TABLE services;
ALTER PUBLICATION supabase_realtime ADD TABLE service_stages;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE chats;
ALTER PUBLICATION supabase_realtime ADD TABLE tracking_history;

-- ============================================
-- DEFAULT STAGES FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION create_default_stages(service_id UUID, stype service_type)
RETURNS VOID AS $$
BEGIN
  IF stype = 'land_title_transfer' THEN
    INSERT INTO service_stages (service_id, stage_order, stage_name, description) VALUES
      (service_id, 1, 'Documents Submitted', 'Initial documents received and logged'),
      (service_id, 2, 'Verification Complete', 'All documents verified and validated'),
      (service_id, 3, 'BIR Processing', 'Bureau of Internal Revenue processing'),
      (service_id, 4, 'Assessors Office', 'Local Assessors Office processing'),
      (service_id, 5, 'Registry of Deeds', 'Registry of Deeds filing and registration'),
      (service_id, 6, 'Ready for Release', 'Document ready for client pickup');
  ELSIF stype = 'deed_of_sale' THEN
    INSERT INTO service_stages (service_id, stage_order, stage_name, description) VALUES
      (service_id, 1, 'Documents Submitted', 'Initial documents received'),
      (service_id, 2, 'Draft Review', 'Deed of Sale draft reviewed by lawyer'),
      (service_id, 3, 'Client Signing', 'Awaiting client signatures'),
      (service_id, 4, 'Notarization', 'Document notarized'),
      (service_id, 5, 'BIR Filing', 'Filed with Bureau of Internal Revenue'),
      (service_id, 6, 'Ready for Release', 'Completed and ready for release');
  ELSIF stype = 'affidavit_processing' THEN
    INSERT INTO service_stages (service_id, stage_order, stage_name, description) VALUES
      (service_id, 1, 'Documents Submitted', 'Affidavit request received'),
      (service_id, 2, 'Drafting', 'Affidavit being drafted by lawyer'),
      (service_id, 3, 'Client Review', 'Client reviewing draft'),
      (service_id, 4, 'Signing & Notarization', 'Signing and notarization'),
      (service_id, 5, 'Ready for Release', 'Completed affidavit ready for pickup');
  ELSE
    INSERT INTO service_stages (service_id, stage_order, stage_name, description) VALUES
      (service_id, 1, 'Documents Submitted', 'Documents received and logged'),
      (service_id, 2, 'Under Review', 'Under review by assigned lawyer'),
      (service_id, 3, 'Processing', 'Active processing stage'),
      (service_id, 4, 'Final Review', 'Final review and quality check'),
      (service_id, 5, 'Ready for Release', 'Completed and ready for release');
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STAFF PERFORMANCE VIEW
-- ============================================

CREATE OR REPLACE VIEW staff_performance WITH (security_invoker) AS
SELECT
  p.id, p.full_name, p.role, p.email, p.avatar_url,
  COUNT(DISTINCT s.id) FILTER (
    WHERE s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id
  ) AS total_assigned,
  COUNT(DISTINCT s.id) FILTER (
    WHERE (s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id)
    AND s.status = 'completed'
  ) AS total_completed,
  COUNT(DISTINCT s.id) FILTER (
    WHERE (s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id)
    AND s.status = 'delayed'
  ) AS total_delayed,
  ROUND(AVG(
    EXTRACT(DAY FROM (s.actual_completion::TIMESTAMPTZ - s.created_at))
  ) FILTER (
    WHERE (s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id)
    AND s.status = 'completed' AND s.actual_completion IS NOT NULL
  ), 1) AS avg_completion_days,
  COUNT(DISTINCT th.id) AS total_actions,
  MAX(th.created_at) AS last_active
FROM profiles p
LEFT JOIN services s ON s.assigned_lawyer_id = p.id OR s.assigned_staff_id = p.id
LEFT JOIN tracking_history th ON th.changed_by = p.id
WHERE p.role IN ('lawyer', 'staff')
GROUP BY p.id, p.full_name, p.role, p.email, p.avatar_url;
