import SidebarLayout from '@/components/sidebar/Sidebar'
import TeamManagement from '@/components/TeamManagement/TeamManagement'
import React from 'react'

const page = () => {
  return (
    <SidebarLayout>
      <TeamManagement/>
    </SidebarLayout>
  )
}

export default page
