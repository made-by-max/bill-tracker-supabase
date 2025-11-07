import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthCallback } from './components/AuthCallback'
import { useAuth } from './contexts/AuthContext'
import {
  addBill as addBillToSupabase,
  addCategory as addCategoryToSupabase,
  deleteBill as deleteBillFromSupabase,
  fetchBills,
  fetchCategories,
} from './lib/supabase'

import AddBill from './components/AddBill'
import AddCategory from './components/AddCategory'
import BillsTable from './components/BillsTable'
import NavBar from './components/NavBar'
import { Login } from './components/Login'

export type Bill = {
  id?: string
  amount: number
  category: string
  date: Date
}

function App() {
  const [shouldShowAddCategory, setShouldShowAddCategory] = useState(false)
  const [categories, setCategories] = useState<string[]>([])
  const [shouldShowAddBill, setShouldShowAddBill] = useState(false)

  const [bills, setBills] = useState<Bill[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  const { user, loading } = useAuth()

  useEffect(() => {
    if (!user || loading) {
      setDataLoading(true)
      return
    }

    const loadData = async () => {
      try {
        const [fetchedBills, fetchedCategories] = await Promise.all([
          fetchBills(user.id),
          fetchCategories(user.id),
        ])

        setBills(fetchedBills)
        setCategories(fetchedCategories)

        // Show forms if no data exists
        if (fetchedCategories.length === 0) {
          setShouldShowAddCategory(true)
        } else if (fetchedBills.length === 0) {
          setShouldShowAddBill(true)
        }
      } catch (error) {
        console.error('Failed to load data:', error)
      } finally {
        setDataLoading(false)
      }
    }

    loadData()
  }, [user, loading])

  const addBill = async (amount: number, category: string, date: Date) => {
    if (!user) return

    try {
      await addBillToSupabase(user.id, { amount, category, date })
      // Refresh bills from Supabase to get the ID
      const fetchedBills = await fetchBills(user.id)
      setBills(fetchedBills)
      setShouldShowAddBill(false)
    } catch (error) {
      console.error('Failed to add bill:', error)
    }
  }

  const addCategory = async (category: string) => {
    if (!user) return

    try {
      await addCategoryToSupabase(user.id, category)
      // Refresh categories from Supabase
      const fetchedCategories = await fetchCategories(user.id)
      setCategories(fetchedCategories)
      setShouldShowAddCategory(false)
    } catch (error) {
      console.error('Failed to add category:', error)
    }
  }

  const showAddCategory = () => {
    setShouldShowAddCategory(true)
  }

  const showAddBill = () => {
    setShouldShowAddBill(true)
  }

  const removeBill = async (index: number) => {
    if (!user) return

    const billToRemove = bills[index]
    if (!billToRemove || !billToRemove.id) return

    try {
      await deleteBillFromSupabase(user.id, billToRemove.id)
      // Refresh bills from Supabase
      const fetchedBills = await fetchBills(user.id)
      setBills(fetchedBills)
    } catch (error) {
      console.error('Failed to delete bill:', error)
    }
  }

  if (loading) {
    return (
      <div className='h-screen flex items-center justify-center'>
        <div className='text-center'>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path='/auth/callback' element={<AuthCallback />} />
      <Route
        path='/'
        element={
          !user ? (
            <Login />
          ) : dataLoading ? (
            <div className='h-screen flex items-center justify-center'>
              <div className='text-center'>
                <p>Loading...</p>
              </div>
            </div>
          ) : (
            <div className='App'>
              {shouldShowAddCategory ? (
                <AddCategory addCategory={addCategory} />
              ) : shouldShowAddBill ? (
                <AddBill addBill={addBill} categories={categories} />
              ) : (
                <div>
                  <NavBar
                    categories={categories}
                    showAddCategory={showAddCategory}
                  />
                  <div className='container flex'>
                    <BillsTable
                      bills={bills}
                      showAddBill={showAddBill}
                      removeBill={removeBill}
                    />
                  </div>
                </div>
              )}
            </div>
          )
        }
      />
    </Routes>
  )
}

export default App