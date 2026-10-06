export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      bw_business_settings: {
        Row: {
          address: string | null
          bank_details: string | null
          business_name: string
          category_warning_threshold: number | null
          created_at: string
          currency: string | null
          email: string | null
          exchange_rate: number | null
          expense_warning_threshold: number | null
          id: string
          invoice_prefix: string | null
          logo_url: string | null
          low_cash_warning_amount: number | null
          phone: string | null
          tax_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          bank_details?: string | null
          business_name?: string
          category_warning_threshold?: number | null
          created_at?: string
          currency?: string | null
          email?: string | null
          exchange_rate?: number | null
          expense_warning_threshold?: number | null
          id?: string
          invoice_prefix?: string | null
          logo_url?: string | null
          low_cash_warning_amount?: number | null
          phone?: string | null
          tax_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          bank_details?: string | null
          business_name?: string
          category_warning_threshold?: number | null
          created_at?: string
          currency?: string | null
          email?: string | null
          exchange_rate?: number | null
          expense_warning_threshold?: number | null
          id?: string
          invoice_prefix?: string | null
          logo_url?: string | null
          low_cash_warning_amount?: number | null
          phone?: string | null
          tax_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bw_clients: {
        Row: {
          address: string | null
          company: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bw_documents: {
        Row: {
          category: string
          created_at: string
          expiry_date: string | null
          file_name: string
          file_size: number | null
          file_url: string
          id: string
          name: string
          notes: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string
          created_at?: string
          expiry_date?: string | null
          file_name: string
          file_size?: number | null
          file_url: string
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          expiry_date?: string | null
          file_name?: string
          file_size?: number | null
          file_url?: string
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bw_invoice_items: {
        Row: {
          created_at: string
          description: string
          id: string
          invoice_id: string
          quantity: number
          total: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          invoice_id: string
          quantity?: number
          total: number
          unit_price: number
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string
          quantity?: number
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "bw_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "bw_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      bw_invoice_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          invoice_id: string
          notes: string | null
          payment_date: string
          payment_method: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          invoice_id: string
          notes?: string | null
          payment_date?: string
          payment_method: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          invoice_id?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string
        }
        Relationships: [
          {
            foreignKeyName: "bw_invoice_payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "bw_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      bw_invoices: {
        Row: {
          client_id: string | null
          created_at: string
          currency: string
          date: string
          due_date: string
          id: string
          invoice_number: string
          linked_package_id: string | null
          notes: string | null
          status: string
          subtotal: number
          tax_amount: number | null
          tax_rate: number | null
          total: number
          updated_at: string
          user_id: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string
          currency?: string
          date?: string
          due_date: string
          id?: string
          invoice_number: string
          linked_package_id?: string | null
          notes?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string
          currency?: string
          date?: string
          due_date?: string
          id?: string
          invoice_number?: string
          linked_package_id?: string | null
          notes?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bw_invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bw_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bw_invoices_linked_package_id_fkey"
            columns: ["linked_package_id"]
            isOneToOne: false
            referencedRelation: "bw_tour_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      bw_quotations: {
        Row: {
          client_id: string | null
          converted_invoice_id: string | null
          created_at: string
          currency: string
          date: string
          id: string
          items: Json
          linked_package_id: string | null
          notes: string | null
          quotation_number: string
          status: string
          subtotal: number
          tax_amount: number | null
          tax_rate: number | null
          terms: string | null
          total: number
          updated_at: string
          user_id: string
          valid_until: string
        }
        Insert: {
          client_id?: string | null
          converted_invoice_id?: string | null
          created_at?: string
          currency?: string
          date?: string
          id?: string
          items?: Json
          linked_package_id?: string | null
          notes?: string | null
          quotation_number: string
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          terms?: string | null
          total?: number
          updated_at?: string
          user_id: string
          valid_until: string
        }
        Update: {
          client_id?: string | null
          converted_invoice_id?: string | null
          created_at?: string
          currency?: string
          date?: string
          id?: string
          items?: Json
          linked_package_id?: string | null
          notes?: string | null
          quotation_number?: string
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          terms?: string | null
          total?: number
          updated_at?: string
          user_id?: string
          valid_until?: string
        }
        Relationships: [
          {
            foreignKeyName: "bw_quotations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bw_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bw_quotations_converted_invoice_id_fkey"
            columns: ["converted_invoice_id"]
            isOneToOne: false
            referencedRelation: "bw_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bw_quotations_linked_package_id_fkey"
            columns: ["linked_package_id"]
            isOneToOne: false
            referencedRelation: "bw_tour_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      bw_receipts: {
        Row: {
          amount: number
          amount_in_alternate_currency: number | null
          client_id: string | null
          client_name: string
          created_at: string
          currency: string
          date: string
          deleted_at: string | null
          description: string | null
          document_url: string | null
          exchange_rate_used: number | null
          id: string
          is_deleted: boolean | null
          linked_package_id: string | null
          payment_method: string
          receipt_number: string
          received_by: string | null
          received_from: string | null
          source_id: string | null
          source_type: string | null
          tags: string[] | null
          tour_package_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          amount_in_alternate_currency?: number | null
          client_id?: string | null
          client_name: string
          created_at?: string
          currency?: string
          date?: string
          deleted_at?: string | null
          description?: string | null
          document_url?: string | null
          exchange_rate_used?: number | null
          id?: string
          is_deleted?: boolean | null
          linked_package_id?: string | null
          payment_method: string
          receipt_number: string
          received_by?: string | null
          received_from?: string | null
          source_id?: string | null
          source_type?: string | null
          tags?: string[] | null
          tour_package_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          amount_in_alternate_currency?: number | null
          client_id?: string | null
          client_name?: string
          created_at?: string
          currency?: string
          date?: string
          deleted_at?: string | null
          description?: string | null
          document_url?: string | null
          exchange_rate_used?: number | null
          id?: string
          is_deleted?: boolean | null
          linked_package_id?: string | null
          payment_method?: string
          receipt_number?: string
          received_by?: string | null
          received_from?: string | null
          source_id?: string | null
          source_type?: string | null
          tags?: string[] | null
          tour_package_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bw_receipts_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "bw_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bw_receipts_linked_package_id_fkey"
            columns: ["linked_package_id"]
            isOneToOne: false
            referencedRelation: "bw_tour_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      bw_sent_emails: {
        Row: {
          created_at: string
          document_id: string
          document_number: string
          document_type: string
          error_message: string | null
          id: string
          recipient_email: string
          recipient_name: string | null
          resend_id: string | null
          sent_at: string
          status: string
          subject: string
          user_id: string
        }
        Insert: {
          created_at?: string
          document_id: string
          document_number: string
          document_type: string
          error_message?: string | null
          id?: string
          recipient_email: string
          recipient_name?: string | null
          resend_id?: string | null
          sent_at?: string
          status?: string
          subject: string
          user_id: string
        }
        Update: {
          created_at?: string
          document_id?: string
          document_number?: string
          document_type?: string
          error_message?: string | null
          id?: string
          recipient_email?: string
          recipient_name?: string | null
          resend_id?: string | null
          sent_at?: string
          status?: string
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      bw_suppliers: {
        Row: {
          address: string | null
          bank_details: string | null
          category: string
          contact_person: string | null
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address?: string | null
          bank_details?: string | null
          category?: string
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          bank_details?: string | null
          category?: string
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bw_telegram_bot_state: {
        Row: {
          authorized_chat_id: number | null
          authorized_user_id: string | null
          id: number
          update_offset: number
          updated_at: string
        }
        Insert: {
          authorized_chat_id?: number | null
          authorized_user_id?: string | null
          id: number
          update_offset?: number
          updated_at?: string
        }
        Update: {
          authorized_chat_id?: number | null
          authorized_user_id?: string | null
          id?: number
          update_offset?: number
          updated_at?: string
        }
        Relationships: []
      }
      bw_telegram_conversations: {
        Row: {
          chat_id: number
          command: string
          created_at: string
          data: Json
          id: string
          step: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          chat_id: number
          command: string
          created_at?: string
          data?: Json
          id?: string
          step?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          chat_id?: number
          command?: string
          created_at?: string
          data?: Json
          id?: string
          step?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      bw_tour_packages: {
        Row: {
          base_cost: number
          created_at: string
          default_price: number
          description: string | null
          duration: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          base_cost?: number
          created_at?: string
          default_price?: number
          description?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          base_cost?: number
          created_at?: string
          default_price?: number
          description?: string | null
          duration?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bw_transactions: {
        Row: {
          amount: number
          category: string
          created_at: string
          currency: string
          date: string
          deleted_at: string | null
          description: string | null
          exchange_rate_used: number | null
          expense_type: string | null
          id: string
          is_deleted: boolean | null
          is_reconciled: boolean
          is_recurring: boolean
          linked_client_id: string | null
          linked_package_id: string | null
          original_amount: number | null
          payment_method: string
          receipt_url: string | null
          recurring_interval: string | null
          supplier_id: string | null
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          category: string
          created_at?: string
          currency?: string
          date?: string
          deleted_at?: string | null
          description?: string | null
          exchange_rate_used?: number | null
          expense_type?: string | null
          id?: string
          is_deleted?: boolean | null
          is_reconciled?: boolean
          is_recurring?: boolean
          linked_client_id?: string | null
          linked_package_id?: string | null
          original_amount?: number | null
          payment_method: string
          receipt_url?: string | null
          recurring_interval?: string | null
          supplier_id?: string | null
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          currency?: string
          date?: string
          deleted_at?: string | null
          description?: string | null
          exchange_rate_used?: number | null
          expense_type?: string | null
          id?: string
          is_deleted?: boolean | null
          is_reconciled?: boolean
          is_recurring?: boolean
          linked_client_id?: string | null
          linked_package_id?: string | null
          original_amount?: number | null
          payment_method?: string
          receipt_url?: string | null
          recurring_interval?: string | null
          supplier_id?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bw_transactions_linked_client_id_fkey"
            columns: ["linked_client_id"]
            isOneToOne: false
            referencedRelation: "bw_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bw_transactions_linked_package_id_fkey"
            columns: ["linked_package_id"]
            isOneToOne: false
            referencedRelation: "bw_tour_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bw_transactions_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "bw_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          package: string | null
          phone: string | null
          replied_at: string | null
          replied_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          package?: string | null
          phone?: string | null
          replied_at?: string | null
          replied_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          package?: string | null
          phone?: string | null
          replied_at?: string | null
          replied_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      guest_reviews: {
        Row: {
          author_name: string
          city: string | null
          comment: string
          country: string | null
          country_code: string | null
          created_at: string
          device: string | null
          external_id: string | null
          id: string
          is_live: boolean
          is_seed: boolean
          package_name: string | null
          rating: number
          source: string
          updated_at: string
          visited_on: string | null
        }
        Insert: {
          author_name: string
          city?: string | null
          comment: string
          country?: string | null
          country_code?: string | null
          created_at?: string
          device?: string | null
          external_id?: string | null
          id?: string
          is_live?: boolean
          is_seed?: boolean
          package_name?: string | null
          rating?: number
          source?: string
          updated_at?: string
          visited_on?: string | null
        }
        Update: {
          author_name?: string
          city?: string | null
          comment?: string
          country?: string | null
          country_code?: string | null
          created_at?: string
          device?: string | null
          external_id?: string | null
          id?: string
          is_live?: boolean
          is_seed?: boolean
          package_name?: string | null
          rating?: number
          source?: string
          updated_at?: string
          visited_on?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      review_link_opens: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          device: string | null
          id: string
          referrer: string | null
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          id?: string
          referrer?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          device?: string | null
          id?: string
          referrer?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          label: string
          section: string
          setting_key: string
          setting_type: string
          setting_value: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          label: string
          section: string
          setting_key: string
          setting_type?: string
          setting_value: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          label?: string
          section?: string
          setting_key?: string
          setting_type?: string
          setting_value?: string
          updated_at?: string
        }
        Relationships: []
      }
      tour_packages: {
        Row: {
          category: string | null
          created_at: string
          currency: string
          description: string | null
          duration: string | null
          exclusions: Json | null
          id: string
          image_url: string | null
          inclusions: Json | null
          is_active: boolean
          price: number
          price_non_resident: number | null
          price_resident: number | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          duration?: string | null
          exclusions?: Json | null
          id?: string
          image_url?: string | null
          inclusions?: Json | null
          is_active?: boolean
          price?: number
          price_non_resident?: number | null
          price_resident?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          duration?: string | null
          exclusions?: Json | null
          id?: string
          image_url?: string | null
          inclusions?: Json | null
          is_active?: boolean
          price?: number
          price_non_resident?: number | null
          price_resident?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      website_images: {
        Row: {
          alt_text: string | null
          category: string
          created_at: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          name: string
          storage_path: string
          updated_at: string | null
          uploaded_by: string | null
          url: string
        }
        Insert: {
          alt_text?: string | null
          category: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          storage_path: string
          updated_at?: string | null
          uploaded_by?: string | null
          url: string
        }
        Update: {
          alt_text?: string | null
          category?: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          storage_path?: string
          updated_at?: string | null
          uploaded_by?: string | null
          url?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
