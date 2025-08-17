
-- Update the handle_new_user function to handle missing metadata gracefully
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    email, 
    first_name, 
    last_name, 
    phone,
    company_name,
    company_size,
    industry,
    country,
    city
  )
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data ->> 'first_name', 'Not Provided'),
    COALESCE(new.raw_user_meta_data ->> 'last_name', 'Not Provided'),
    new.raw_user_meta_data ->> 'phone',
    COALESCE(new.raw_user_meta_data ->> 'company_name', 'Not Provided'),
    new.raw_user_meta_data ->> 'company_size',
    new.raw_user_meta_data ->> 'industry',
    COALESCE(new.raw_user_meta_data ->> 'country', 'Zambia'),
    new.raw_user_meta_data ->> 'city'
  );
  RETURN new;
END;
$$;
