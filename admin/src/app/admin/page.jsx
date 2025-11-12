import React from 'react'
import DashboardOverview from './Dashboard'
import SidebarLayout from '@/components/sidebar/Sidebar'

function page() {
  return (
    <div>
      <SidebarLayout>
        <DashboardOverview/>
      </SidebarLayout>
      
    </div>
  )
}

export default page
