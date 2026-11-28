-- Keep historical orders and workflows compatible.
alter table public.commandes
  add column if not exists nom_famille text,
  add column if not exists prenom text,
  add column if not exists acquisition text,
  add column if not exists campagne text;
