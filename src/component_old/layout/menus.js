

export  const  menus = [
  {
    id: 1,
    department_id: [1,2,3,4,5,6,7,8,9,10,11],
    title: 'Dashboard',
    subtitle: 'Dashboard',
    icon: 'dashboard',
    path: '/dashboard',
  },
  {
    id: 2,
    department_id: [2,3,4],
    title: 'Patient',
    subtitle: 'Patient',
    icon: 'user',
    path: '/patient',
    submenus: [
      {
        id: 1,
        department_id: [2,3,4],
        title: 'Add Patient',
        subtitle: 'OP/IP REGISTRATION',
        path: '/patient/add',
        submenus: [
        {
            id: 1,
            department_id: [2,3,4],
            title: 'Add Patient',
            subtitle: 'Add Patient',
            path: '/patient/add',
        },
        {
            id: 2,
            department_id: [2,3,4],
            title: 'Patient List',
            subtitle: 'Patient List',
            path: '/patient/list',
        },
        ],
    },
    {
        id: 2,
        department_id: [2,3,4],
        title: 'Day Patient',
        subtitle: 'Day Patient',
        path: '/patient/day_patient',
    },
    {
        id: 3,
        department_id: [2,3,4],
        title: 'Search Patient',
        subtitle: 'Search Patient',
        path: '/patient/search_patient',
    },
    
    ],
  },
  {
    id: 3,
    department_id: [2,3,4],
    title: 'Pharmacy Bill',
    subtitle: 'Pharmacy Billing',
    icon: 'Pharmacy_Bill',
    path: '/Pharmacy/Bill_Add',
  },
  {
    id: 4,
    department_id: [2,3,4],
    title: 'Pharmacy Bill New',
    subtitle: 'Pharmacy Billing New',
    icon: 'Pharmacy_Bill',
    path: '/Pharmacy/Bill_Add_new',
  }
]

