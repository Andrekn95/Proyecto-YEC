import { Routes } from '@angular/router';
import { MY_ROUTES } from '@routes';
import { UserList, UserForm } from '@adminModule';
import { OtroForm } from '@/pages/admin/components/otro-form/otro-form';
import { EnrollmentCapacityList } from '@/pages/admin/components/enrollment-capacity-list/enrollment-capacity-list';
import { EnrollmentCapacityFormComponent } from './components/enrollment-capacity-form/enrollment-capacity-form';
export default [
    
    {
        path: MY_ROUTES.adminPages.user.base,
        title: 'Listado de Usuarios',
        loadComponent: () => UserList
    },

    {
        path: MY_ROUTES.adminPages.user.form.base,
        title: 'User Form',
        loadComponent: () => UserForm
    },

    {
        path: MY_ROUTES.adminPages.user.otro.base,
        title: 'Otro',
        loadComponent: () => OtroForm
    },

    {
        path: MY_ROUTES.adminPages.enrollmentCapacity.base,
        title: 'Administración de Cupos',
        loadComponent: () => EnrollmentCapacityList
    },

    {
        path: MY_ROUTES.adminPages.enrollmentCapacity.form.base,
        title: 'Crear Cupos',
        // 🛠️ CORREGIDO: Apunta al nombre correcto de la clase
        loadComponent: () => EnrollmentCapacityFormComponent
    },

    {
        path: MY_ROUTES.adminPages.enrollmentCapacity.edit.base,
        title: 'Editar Cupos',
        // 🛠️ CORREGIDO: Apunta al nombre correcto de la clase
        loadComponent: () => EnrollmentCapacityFormComponent
    }

] as Routes;