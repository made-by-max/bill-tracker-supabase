import { createClient } from '@supabase/supabase-js'
import type { Bill } from '../App'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function addBill(
  userId: string,
  bill: Omit<Bill, 'id'>
): Promise<void> {
  const { error } = await supabase.from('bills').insert({
    user_id: userId,
    amount: bill.amount,
    category: bill.category,
    date: bill.date.toISOString(),
  })

  if (error) {
    console.error('Error adding bill:', error)
    throw error
  }
}
export async function addCategory(userId: string, name: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .insert({ user_id: userId, name })

  if (error) {
    console.error('Error adding category:', error)
    throw error
  }
}
export async function fetchCategories(userId: string): Promise<string[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('name')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error('Error fetching categories:', error)
    throw error
  }
  return data?.map((cat) => cat.name) || []
}

export async function fetchBills(userId: string): Promise<Bill[]> {
  const { data, error } = await supabase
    .from('bills')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })

  if (error) {
    console.error('Error fetching bills:', error)
    throw error
  }

  return (
    data?.map((bill) => ({
      id: bill.id,
      amount: Number(bill.amount),
      category: bill.category,
      date: new Date(bill.date),
    })) || []
  )
}

export async function deleteBill(
  userId: string,
  billId: string
): Promise<void> {
  const { error } = await supabase
    .from('bills')
    .delete()
    .eq('id', billId)
    .eq('user_id', userId)

  if (error) {
    console.error('Error deleting bill:', error)
    throw error
  }
}