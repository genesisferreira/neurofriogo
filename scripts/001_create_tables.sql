-- Tabela de compressores
CREATE TABLE IF NOT EXISTS public.compressores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  modelo TEXT NOT NULL,
  capacidade_resfriado INTEGER NOT NULL DEFAULT 0,
  capacidade_congelado INTEGER NOT NULL DEFAULT 0,
  potencia_resfriado DECIMAL(10,2),
  potencia_congelado DECIMAL(10,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de categorias do tunel
CREATE TABLE IF NOT EXISTS public.categorias_tunel (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chave TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  tempo_base INTEGER NOT NULL DEFAULT 45,
  fator DECIMAL(10,4) NOT NULL DEFAULT 0.15,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de perfis de usuarios (referencia auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.compressores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias_tunel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies para compressores (apenas admins podem modificar, todos podem ler)
CREATE POLICY "compressores_select_all" ON public.compressores FOR SELECT USING (true);
CREATE POLICY "compressores_insert_admin" ON public.compressores FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "compressores_update_admin" ON public.compressores FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "compressores_delete_admin" ON public.compressores FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Policies para categorias_tunel (apenas admins podem modificar, todos podem ler)
CREATE POLICY "categorias_select_all" ON public.categorias_tunel FOR SELECT USING (true);
CREATE POLICY "categorias_insert_admin" ON public.categorias_tunel FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "categorias_update_admin" ON public.categorias_tunel FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "categorias_delete_admin" ON public.categorias_tunel FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Policies para profiles
CREATE POLICY "profiles_select_admin" ON public.profiles FOR SELECT USING (
  auth.uid() = id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_admin" ON public.profiles FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = true)
);

-- Trigger para criar perfil automaticamente quando usuario se cadastra
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, is_admin)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE((NEW.raw_user_meta_data ->> 'is_admin')::boolean, false)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Inserir dados iniciais de compressores
INSERT INTO public.compressores (modelo, capacidade_resfriado, capacidade_congelado, potencia_resfriado, potencia_congelado) VALUES
('TFH2480Z', 4200, 2100, 0.8, 1.2),
('TFH4518Y', 5300, 2700, 1.0, 1.5),
('TFH4524F', 6800, 3500, 1.2, 1.8),
('TFH5524F', 8500, 4300, 1.5, 2.2),
('CAJ4513Y', 3400, 1700, 0.6, 1.0),
('CAJ4517Z', 4700, 2400, 0.9, 1.3),
('CAJ4519Z', 5100, 2600, 1.0, 1.4),
('CAJ9480Z', 5700, 2900, 1.1, 1.6),
('CAJ9513Z', 7500, 3800, 1.4, 2.0),
('NJ9238GK', 9200, 4600, 1.7, 2.5),
('NJ2212GK', 6500, 3300, 1.2, 1.8),
('NJ9232GK', 7800, 4000, 1.5, 2.1),
('NJ9238GS', 8100, 4100, 1.6, 2.3),
('TAG4546Y', 6100, 3100, 1.1, 1.7),
('TAG4553Y', 7000, 3600, 1.3, 1.9),
('TAG4561Y', 7900, 4000, 1.5, 2.1),
('TAG4568Y', 8700, 4400, 1.6, 2.4),
('TAG4573Y', 9500, 4800, 1.8, 2.6),
('SZ115-4CAI', 10800, 5400, 2.0, 2.9),
('SZ120-4CAI', 12500, 6300, 2.3, 3.3),
('SZ160-4CAI', 15200, 7600, 2.8, 4.0),
('SZ185-4CAI', 18000, 9000, 3.2, 4.6),
('SZ240-4CAI', 22500, 11300, 4.0, 5.8),
('SZ300-4CAI', 28000, 14000, 5.0, 7.2),
('HGX4/465-4S', 32000, 16000, 5.8, 8.4),
('HGX5/725-4S', 42000, 21000, 7.5, 10.8),
('HGX6/1080-4S', 55000, 27500, 9.8, 14.2)
ON CONFLICT DO NOTHING;

-- Inserir categorias do tunel
INSERT INTO public.categorias_tunel (chave, nome, tempo_base, fator) VALUES
('carnes', 'Carnes', 50, 0.18),
('aves', 'Aves', 45, 0.16),
('peixes', 'Peixes', 40, 0.15),
('vegetais', 'Vegetais', 35, 0.12),
('frutas', 'Frutas', 35, 0.12),
('pratos_prontos', 'Pratos Prontos', 55, 0.20),
('salgados', 'Salgados', 45, 0.15),
('massas', 'Massas', 50, 0.17),
('paes', 'Pães', 40, 0.14),
('pao_queijo', 'Pão de Queijo', 45, 0.15),
('sorvetes', 'Sorvetes', 60, 0.22)
ON CONFLICT (chave) DO NOTHING;
