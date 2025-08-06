export type Result<T> = {
  success: boolean;
  value?: T;
  error?: any;
};

export type Bug = {
  id: number;
  name: string;
  story_type: string;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  custom_fields: { field_id: string; value_id: string; value: string }[];
  labels: { name: string }[];
  estimate: number | null;
  stats: { num_related_documents: number };
  app_url: string;
  team_name?: string;
  group_id?: string;
};

export type Group = {
  id: string;
  name: string;
};

export type CustomField = {
  id: string;
  name: string;
  values: { id: string; value: string }[];
}; 