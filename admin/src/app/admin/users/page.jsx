import SidebarLayout from '@/components/sidebar/Sidebar'
import UserManagement from '@/components/UserManagement/UserManagement'
import React from 'react'

const page = () => {
  return (
    <SidebarLayout>
      <UserManagement/>
    </SidebarLayout>
  )
}

export default page
