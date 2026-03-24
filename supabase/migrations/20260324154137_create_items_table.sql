/*
  # ReLife AI - Items Table Setup

  1. New Tables
    - `items`
      - `id` (uuid, primary key) - Unique identifier for each item
      - `user_id` (uuid, foreign key) - References the user who created the item
      - `name` (text) - Name of the item being shared
      - `expiry_date` (date) - When the item expires
      - `created_at` (timestamptz) - When the item was added
      - `requested` (boolean) - Whether someone has requested this item
      
  2. Security
    - Enable RLS on `items` table
    - Add policy for authenticated users to read all items
    - Add policy for authenticated users to insert their own items
    - Add policy for users to update their own items
    - Add policy for users to delete their own items
*/

CREATE TABLE IF NOT EXISTS items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  name text NOT NULL,
  expiry_date date NOT NULL,
  created_at timestamptz DEFAULT now(),
  requested boolean DEFAULT false
);

ALTER TABLE items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view all items"
  ON items
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own items"
  ON items
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own items"
  ON items
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own items"
  ON items
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS items_expiry_date_idx ON items(expiry_date);
CREATE INDEX IF NOT EXISTS items_user_id_idx ON items(user_id);