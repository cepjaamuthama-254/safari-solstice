-- Insert admin role for the user
INSERT INTO public.user_roles (user_id, role)
VALUES ('7d889001-0211-4a88-ac02-c72444e4245d', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;