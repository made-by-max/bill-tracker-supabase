import { useState, useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthCallback } from './components/AuthCallback'
import { useAuth } from './contexts/AuthContext'

import AddBill from './components/AddBill'
import AddCategory from './components/AddCategory'
import BillsTable from './components/BillsTable'
import NavBar from './components/NavBar'
import {Login} from './components/Login'

export type Bill = {
  amount: number
  category: string
  date: Date
}

function App() {
  const [shouldShowAddCategory, setShouldShowAddCategory] = useState(false)
  const [categories, setCategories] = useState<string[]>([])
  const [shouldShowAddBill, setShouldShowAddBill] = useState(false)

  const [bills, setBills] = useState<Bill[]>([])

  const { user, loading } = useAuth()

  useEffect(() => {
    const categoriesInLocalStorage = localStorage.getItem('categories')
    const billsInLocalStorage = localStorage.getItem('bills')

    if (categoriesInLocalStorage) {
      setCategories(JSON.parse(categoriesInLocalStorage) as string[])
    }

    if (billsInLocalStorage) {
      setBills(JSON.parse(billsInLocalStorage) as Bill[])
    }
    if (!categoriesInLocalStorage) {
      setShouldShowAddCategory(true)
    }
    if (!billsInLocalStorage) {
      setShouldShowAddBill(true)
    }
  }, [])

  const addBill = (amount: number, category: string, date: Date) => {
    const bill: Bill = { amount, category, date }
    const updatedBills = [...(bills || []), bill]
    setBills(updatedBills)
    setShouldShowAddBill(false)
    localStorage.setItem('bills', JSON.stringify(updatedBills))
  }

  const addCategory = (category: string) => {
    const updatedCategories = [...(categories || []), category]
    setCategories(updatedCategories)
    setShouldShowAddCategory(false)
    localStorage.setItem('categories', JSON.stringify(updatedCategories))
  }

  const showAddCategory = () => {
    setShouldShowAddCategory(true)
  }

  const showAddBill = () => {
    setShouldShowAddBill(true)
  }

  const removeBill = (index: number) => {
    let updatedBills = [...bills]
    updatedBills = updatedBills
      .slice(0, index)
      .concat(updatedBills.slice(index + 1, updatedBills.length))
    setBills(updatedBills)
    localStorage.setItem('bills', JSON.stringify(updatedBills))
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
