export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      absence_records: {
        Row: {
          created_by: string
          created_date: string
          date: string
          employee_id: string | null
          id: string
          is_approved: boolean
          is_paid: boolean
          reason: string
        }
        Insert: {
          created_by: string
          created_date?: string
          date: string
          employee_id?: string | null
          id?: string
          is_approved?: boolean
          is_paid?: boolean
          reason: string
        }
        Update: {
          created_by?: string
          created_date?: string
          date?: string
          employee_id?: string | null
          id?: string
          is_approved?: boolean
          is_paid?: boolean
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "absence_records_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      allowances: {
        Row: {
          amount: number
          created_at: string
          employee_id: string | null
          id: string
          name: string
          taxable: boolean
          type: string
        }
        Insert: {
          amount: number
          created_at?: string
          employee_id?: string | null
          id?: string
          name: string
          taxable?: boolean
          type?: string
        }
        Update: {
          amount?: number
          created_at?: string
          employee_id?: string | null
          id?: string
          name?: string
          taxable?: boolean
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "allowances_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      company_information: {
        Row: {
          address: string
          created_at: string
          default_template_id: string | null
          email: string
          id: string
          logo: string | null
          name: string
          organization_id: string | null
          phone: string
          tax_number: string
          updated_at: string
          user_id: string
          website: string
        }
        Insert: {
          address?: string
          created_at?: string
          default_template_id?: string | null
          email?: string
          id?: string
          logo?: string | null
          name?: string
          organization_id?: string | null
          phone?: string
          tax_number?: string
          updated_at?: string
          user_id: string
          website?: string
        }
        Update: {
          address?: string
          created_at?: string
          default_template_id?: string | null
          email?: string
          id?: string
          logo?: string | null
          name?: string
          organization_id?: string | null
          phone?: string
          tax_number?: string
          updated_at?: string
          user_id?: string
          website?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_information_default_template_id_fkey"
            columns: ["default_template_id"]
            isOneToOne: false
            referencedRelation: "payslip_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_information_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      deductions: {
        Row: {
          amount: number
          created_at: string
          employee_id: string | null
          id: string
          name: string
          type: string
        }
        Insert: {
          amount: number
          created_at?: string
          employee_id?: string | null
          id?: string
          name: string
          type?: string
        }
        Update: {
          amount?: number
          created_at?: string
          employee_id?: string | null
          id?: string
          name?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "deductions_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          code: string
          created_at: string
          id: string
          manager_id: string | null
          name: string
          organization_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          manager_id?: string | null
          name: string
          organization_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          manager_id?: string | null
          name?: string
          organization_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_documents: {
        Row: {
          document_name: string
          document_type: string
          employee_id: string
          file_size: number | null
          file_url: string
          id: string
          is_active: boolean
          mime_type: string | null
          notes: string | null
          uploaded_at: string
          uploaded_by: string
        }
        Insert: {
          document_name: string
          document_type: string
          employee_id: string
          file_size?: number | null
          file_url: string
          id?: string
          is_active?: boolean
          mime_type?: string | null
          notes?: string | null
          uploaded_at?: string
          uploaded_by: string
        }
        Update: {
          document_name?: string
          document_type?: string
          employee_id?: string
          file_size?: number | null
          file_url?: string
          id?: string
          is_active?: boolean
          mime_type?: string | null
          notes?: string | null
          uploaded_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_documents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_emergency_contacts: {
        Row: {
          address: string | null
          contact_name: string
          created_at: string
          email: string | null
          employee_id: string
          id: string
          is_primary_contact: boolean
          primary_phone: string
          relationship: string
          secondary_phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          contact_name: string
          created_at?: string
          email?: string | null
          employee_id: string
          id?: string
          is_primary_contact?: boolean
          primary_phone: string
          relationship: string
          secondary_phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          contact_name?: string
          created_at?: string
          email?: string | null
          employee_id?: string
          id?: string
          is_primary_contact?: boolean
          primary_phone?: string
          relationship?: string
          secondary_phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_emergency_contacts_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_notes: {
        Row: {
          content: string
          created_at: string
          created_by: string
          employee_id: string
          id: string
          is_confidential: boolean
          note_type: string
          subject: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          created_by: string
          employee_id: string
          id?: string
          is_confidential?: boolean
          note_type: string
          subject: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string
          employee_id?: string
          id?: string
          is_confidential?: boolean
          note_type?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_notes_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_qualifications: {
        Row: {
          completion_date: string | null
          created_at: string
          employee_id: string
          expiry_date: string | null
          field_of_study: string | null
          grade_or_score: string | null
          id: string
          institution: string
          is_verified: boolean
          qualification_name: string
          qualification_type: string
          start_date: string | null
          updated_at: string
          verification_date: string | null
          verification_notes: string | null
        }
        Insert: {
          completion_date?: string | null
          created_at?: string
          employee_id: string
          expiry_date?: string | null
          field_of_study?: string | null
          grade_or_score?: string | null
          id?: string
          institution: string
          is_verified?: boolean
          qualification_name: string
          qualification_type: string
          start_date?: string | null
          updated_at?: string
          verification_date?: string | null
          verification_notes?: string | null
        }
        Update: {
          completion_date?: string | null
          created_at?: string
          employee_id?: string
          expiry_date?: string | null
          field_of_study?: string | null
          grade_or_score?: string | null
          id?: string
          institution?: string
          is_verified?: boolean
          qualification_name?: string
          qualification_type?: string
          start_date?: string | null
          updated_at?: string
          verification_date?: string | null
          verification_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_qualifications_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_work_history: {
        Row: {
          company_name: string
          created_at: string
          department: string | null
          employee_id: string
          end_date: string | null
          id: string
          is_current: boolean
          job_description: string | null
          position_title: string
          reason_for_leaving: string | null
          salary_range: string | null
          start_date: string
          supervisor_contact: string | null
          supervisor_name: string | null
          updated_at: string
        }
        Insert: {
          company_name: string
          created_at?: string
          department?: string | null
          employee_id: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          job_description?: string | null
          position_title: string
          reason_for_leaving?: string | null
          salary_range?: string | null
          start_date: string
          supervisor_contact?: string | null
          supervisor_name?: string | null
          updated_at?: string
        }
        Update: {
          company_name?: string
          created_at?: string
          department?: string | null
          employee_id?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          job_description?: string | null
          position_title?: string
          reason_for_leaving?: string | null
          salary_range?: string | null
          start_date?: string
          supervisor_contact?: string | null
          supervisor_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_work_history_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          bank_account: string | null
          created_at: string
          department: string
          email: string
          employee_number: string
          first_name: string
          id: string
          last_name: string
          napsa_number: string | null
          nhima_number: string | null
          organization_id: string | null
          phone: string | null
          position: string
          salary: number
          start_date: string
          status: string
          tax_number: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bank_account?: string | null
          created_at?: string
          department: string
          email: string
          employee_number: string
          first_name: string
          id?: string
          last_name: string
          napsa_number?: string | null
          nhima_number?: string | null
          organization_id?: string | null
          phone?: string | null
          position: string
          salary: number
          start_date: string
          status?: string
          tax_number?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bank_account?: string | null
          created_at?: string
          department?: string
          email?: string
          employee_number?: string
          first_name?: string
          id?: string
          last_name?: string
          napsa_number?: string | null
          nhima_number?: string | null
          organization_id?: string | null
          phone?: string | null
          position?: string
          salary?: number
          start_date?: string
          status?: string
          tax_number?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "employees_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      global_allowances: {
        Row: {
          category: string
          created_at: string
          default_amount: number
          id: string
          name: string
          organization_id: string | null
          taxable: boolean
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          default_amount: number
          id?: string
          name: string
          organization_id?: string | null
          taxable?: boolean
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          default_amount?: number
          id?: string
          name?: string
          organization_id?: string | null
          taxable?: boolean
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "global_allowances_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      global_deductions: {
        Row: {
          category: string
          created_at: string
          default_amount: number
          id: string
          name: string
          organization_id: string | null
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          default_amount: number
          id?: string
          name: string
          organization_id?: string | null
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          default_amount?: number
          id?: string
          name?: string
          organization_id?: string | null
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "global_deductions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      job_titles: {
        Row: {
          created_at: string
          department_id: string | null
          grade: string
          id: string
          max_salary: number
          min_salary: number
          organization_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          grade: string
          id?: string
          max_salary: number
          min_salary: number
          organization_id?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          grade?: string
          id?: string
          max_salary?: number
          min_salary?: number
          organization_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_titles_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_titles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_requests: {
        Row: {
          applied_date: string
          approved_by: string | null
          approved_date: string | null
          created_at: string
          days: number
          employee_id: string | null
          end_date: string
          id: string
          is_paid: boolean | null
          leave_type_id: string | null
          reason: string | null
          start_date: string
          status: string
        }
        Insert: {
          applied_date?: string
          approved_by?: string | null
          approved_date?: string | null
          created_at?: string
          days: number
          employee_id?: string | null
          end_date: string
          id?: string
          is_paid?: boolean | null
          leave_type_id?: string | null
          reason?: string | null
          start_date: string
          status?: string
        }
        Update: {
          applied_date?: string
          approved_by?: string | null
          approved_date?: string | null
          created_at?: string
          days?: number
          employee_id?: string | null
          end_date?: string
          id?: string
          is_paid?: boolean | null
          leave_type_id?: string | null
          reason?: string | null
          start_date?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leave_requests_leave_type_id_fkey"
            columns: ["leave_type_id"]
            isOneToOne: false
            referencedRelation: "leave_types"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_types: {
        Row: {
          carry_over_days: number
          color: string
          created_at: string
          days_per_year: number
          id: string
          is_paid: boolean
          name: string
          organization_id: string | null
          requires_approval: boolean
          user_id: string
        }
        Insert: {
          carry_over_days?: number
          color?: string
          created_at?: string
          days_per_year: number
          id?: string
          is_paid?: boolean
          name: string
          organization_id?: string | null
          requires_approval?: boolean
          user_id: string
        }
        Update: {
          carry_over_days?: number
          color?: string
          created_at?: string
          days_per_year?: number
          id?: string
          is_paid?: boolean
          name?: string
          organization_id?: string | null
          requires_approval?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_types_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string | null
          id: string
          invited_at: string | null
          invited_by: string | null
          is_active: boolean | null
          joined_at: string | null
          organization_id: string
          role: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          is_active?: boolean | null
          joined_at?: string | null
          organization_id: string
          role: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          invited_at?: string | null
          invited_by?: string | null
          is_active?: boolean | null
          joined_at?: string | null
          organization_id?: string
          role?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string | null
          created_at: string | null
          email: string | null
          id: string
          logo_url: string | null
          max_employees: number | null
          name: string
          phone: string | null
          slug: string
          subscription_plan: string | null
          subscription_status: string | null
          tax_number: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          logo_url?: string | null
          max_employees?: number | null
          name: string
          phone?: string | null
          slug: string
          subscription_plan?: string | null
          subscription_status?: string | null
          tax_number?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          logo_url?: string | null
          max_employees?: number | null
          name?: string
          phone?: string | null
          slug?: string
          subscription_plan?: string | null
          subscription_status?: string | null
          tax_number?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      payroll_calculations: {
        Row: {
          created_at: string
          employee_id: string | null
          gross_salary: number
          id: string
          napsa: number
          net_salary: number
          nhima: number
          paye: number
          period: string
          taxable_income: number
          total_allowances: number
          total_deductions: number
        }
        Insert: {
          created_at?: string
          employee_id?: string | null
          gross_salary: number
          id?: string
          napsa: number
          net_salary: number
          nhima: number
          paye: number
          period: string
          taxable_income: number
          total_allowances?: number
          total_deductions: number
        }
        Update: {
          created_at?: string
          employee_id?: string | null
          gross_salary?: number
          id?: string
          napsa?: number
          net_salary?: number
          nhima?: number
          paye?: number
          period?: string
          taxable_income?: number
          total_allowances?: number
          total_deductions?: number
        }
        Relationships: [
          {
            foreignKeyName: "payroll_calculations_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_processing_batches: {
        Row: {
          completed_at: string | null
          created_by: string
          employee_selection: Json | null
          error_details: Json | null
          failed_employees: number
          id: string
          period: string
          processed_employees: number
          processing_options: Json | null
          started_at: string
          status: string
          total_employees: number
        }
        Insert: {
          completed_at?: string | null
          created_by: string
          employee_selection?: Json | null
          error_details?: Json | null
          failed_employees?: number
          id?: string
          period: string
          processed_employees?: number
          processing_options?: Json | null
          started_at?: string
          status?: string
          total_employees?: number
        }
        Update: {
          completed_at?: string | null
          created_by?: string
          employee_selection?: Json | null
          error_details?: Json | null
          failed_employees?: number
          id?: string
          period?: string
          processed_employees?: number
          processing_options?: Json | null
          started_at?: string
          status?: string
          total_employees?: number
        }
        Relationships: []
      }
      payroll_ytd_summary: {
        Row: {
          created_at: string
          employee_id: string
          id: string
          last_updated: string
          periods_processed: number
          year: number
          ytd_gross_salary: number
          ytd_napsa: number
          ytd_net_salary: number
          ytd_nhima: number
          ytd_other_deductions: number
          ytd_paye: number
          ytd_taxable_income: number
          ytd_total_allowances: number
          ytd_total_deductions: number
        }
        Insert: {
          created_at?: string
          employee_id: string
          id?: string
          last_updated?: string
          periods_processed?: number
          year: number
          ytd_gross_salary?: number
          ytd_napsa?: number
          ytd_net_salary?: number
          ytd_nhima?: number
          ytd_other_deductions?: number
          ytd_paye?: number
          ytd_taxable_income?: number
          ytd_total_allowances?: number
          ytd_total_deductions?: number
        }
        Update: {
          created_at?: string
          employee_id?: string
          id?: string
          last_updated?: string
          periods_processed?: number
          year?: number
          ytd_gross_salary?: number
          ytd_napsa?: number
          ytd_net_salary?: number
          ytd_nhima?: number
          ytd_other_deductions?: number
          ytd_paye?: number
          ytd_taxable_income?: number
          ytd_total_allowances?: number
          ytd_total_deductions?: number
        }
        Relationships: []
      }
      payslip_templates: {
        Row: {
          created_at: string
          header_style: string
          id: string
          include_company_logo: boolean
          name: string
          organization_id: string | null
          primary_color: string
          secondary_color: string
          show_leave_information: boolean
          show_tax_breakdown: boolean
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          header_style?: string
          id?: string
          include_company_logo?: boolean
          name: string
          organization_id?: string | null
          primary_color?: string
          secondary_color?: string
          show_leave_information?: boolean
          show_tax_breakdown?: boolean
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          header_style?: string
          id?: string
          include_company_logo?: boolean
          name?: string
          organization_id?: string | null
          primary_color?: string
          secondary_color?: string
          show_leave_information?: boolean
          show_tax_breakdown?: boolean
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payslip_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          city: string | null
          company_name: string
          company_size: string | null
          country: string
          created_at: string
          email: string
          first_name: string
          id: string
          industry: string | null
          last_name: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          subscription_status: Database["public"]["Enums"]["subscription_status"]
          updated_at: string
        }
        Insert: {
          city?: string | null
          company_name: string
          company_size?: string | null
          country?: string
          created_at?: string
          email: string
          first_name: string
          id: string
          industry?: string | null
          last_name: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
        }
        Update: {
          city?: string | null
          company_name?: string
          company_size?: string | null
          country?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          industry?: string | null
          last_name?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
          updated_at?: string
        }
        Relationships: []
      }
      signup_submissions: {
        Row: {
          company_name: string
          company_size: string | null
          country: string
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          notes: string | null
          phone: string | null
          processed_at: string | null
          processed_by: string | null
          submission_status: string
        }
        Insert: {
          company_name: string
          company_size?: string | null
          country?: string
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          notes?: string | null
          phone?: string | null
          processed_at?: string | null
          processed_by?: string | null
          submission_status?: string
        }
        Update: {
          company_name?: string
          company_size?: string | null
          country?: string
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          notes?: string | null
          phone?: string | null
          processed_at?: string | null
          processed_by?: string | null
          submission_status?: string
        }
        Relationships: []
      }
      tax_settings: {
        Row: {
          created_at: string
          id: string
          organization_id: string | null
          setting_data: Json
          setting_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          organization_id?: string | null
          setting_data: Json
          setting_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string | null
          setting_data?: Json
          setting_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tax_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_organization_ids: {
        Args: { user_uuid: string }
        Returns: string[]
      }
      get_user_organizations: {
        Args: { user_uuid: string }
        Returns: {
          organization_id: string
        }[]
      }
      update_payroll_ytd: {
        Args: {
          p_employee_id: string
          p_period: string
          p_gross_salary: number
          p_total_allowances: number
          p_taxable_income: number
          p_paye: number
          p_napsa: number
          p_nhima: number
          p_total_deductions: number
          p_net_salary: number
          p_other_deductions?: number
        }
        Returns: undefined
      }
      user_has_org_role: {
        Args: { user_uuid: string; org_id: string; required_role: string }
        Returns: boolean
      }
    }
    Enums: {
      subscription_status: "pending" | "active" | "suspended" | "cancelled"
      user_role: "admin" | "hr_manager" | "payroll_officer" | "employee"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      subscription_status: ["pending", "active", "suspended", "cancelled"],
      user_role: ["admin", "hr_manager", "payroll_officer", "employee"],
    },
  },
} as const
