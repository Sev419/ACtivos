import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding data...')

  // Limpiar datos
  await prisma.chatMessage.deleteMany()
  await prisma.requestDocument.deleteMany()
  await prisma.request.deleteMany()
  await prisma.user.deleteMany()
  await prisma.building.deleteMany()
  await prisma.tenant.deleteMany()

  // 1. Tenants (Clientes)
  const tenant1 = await prisma.tenant.create({
    data: {
      nombre_cliente: 'Inmobiliaria Alfa',
      tipo_cliente: 'residencial',
    },
  })

  const tenant2 = await prisma.tenant.create({
    data: {
      nombre_cliente: 'Administracion Global',
      tipo_cliente: 'comercial',
    },
  })

  // 1.5 Tenant maestro para SuperAdmin
  const tenantSystem = await prisma.tenant.create({
    data: {
      nombre_cliente: 'ACtivos System',
      tipo_cliente: 'system',
    },
  })

  console.log('Tenants created')

  // 2. Buildings (Edificios)
  const buildingA = await prisma.building.create({
    data: {
      tenant_id: tenant1.id,
      nombre: 'Edificio Los Pinos',
      direccion: 'Calle 100 # 15-20',
      ciudad: 'Bogota',
    },
  })

  const buildingB = await prisma.building.create({
    data: {
      tenant_id: tenant1.id,
      nombre: 'Conjunto Residencial El Bosque',
      direccion: 'Carrera 7 # 120-10',
      ciudad: 'Bogota',
    },
  })

  const buildingC = await prisma.building.create({
    data: {
      tenant_id: tenant2.id,
      nombre: 'Torre Empresarial Norte',
      direccion: 'Avenida 9 # 116-30',
      ciudad: 'Medellin',
    },
  })

  console.log('Buildings created')

  // Hash Password Demo
  const passwordHash = await bcrypt.hash('Admin123*', 10)
  const residentPasswordHash = await bcrypt.hash('Residente123*', 10)

  // 3. Admin Users
  await prisma.user.create({
    data: {
      tenant_id: tenantSystem.id,
      nombre: 'Super Administrador',
      documento: '90009000',
      email: 'superadmin@activos.com',
      rol: 'superadmin',
      password_hash: passwordHash,
    },
  })

  await prisma.user.create({
    data: {
      tenant_id: tenant1.id,
      building_id: buildingA.id,
      nombre: 'Carlos Admin Pinos',
      documento: '10001000',
      email: 'admin.pinos@alfa.com',
      rol: 'admin',
      password_hash: passwordHash,
    },
  })

  await prisma.user.create({
    data: {
      tenant_id: tenant1.id,
      building_id: buildingB.id,
      nombre: 'Marta Admin Bosque',
      documento: '20002000',
      email: 'admin.bosque@alfa.com',
      rol: 'admin',
      password_hash: passwordHash,
    },
  })

  await prisma.user.create({
    data: {
      tenant_id: tenant2.id,
      building_id: buildingC.id,
      nombre: 'Juan Admin Empresa',
      documento: '30003000',
      email: 'admin.robles@alfa.com',
      rol: 'admin',
      password_hash: passwordHash,
    },
  })

  console.log('Admins and Superadmin created')

  // 4. Resident Users
  const residentsData = [
    {
      tenant_id: tenant1.id,
      building_id: buildingA.id,
      nombre: 'Ana Residente',
      documento: '101',
      email: 'ana.residente.demo@activos.local',
      telefono: '3000000101',
      rol: 'user',
      estado: 'activo',
      password_hash: residentPasswordHash,
      codigo_usuario: 'PINOS-101',
      unidad: 'Apto 101',
      canal_notificacion_preferido: 'email',
      must_change_password: true,
    },
    {
      tenant_id: tenant1.id,
      building_id: buildingA.id,
      nombre: 'Luis Residente',
      documento: '102',
      email: 'luis.residente.demo@activos.local',
      telefono: '3000000102',
      rol: 'user',
      estado: 'activo',
      password_hash: residentPasswordHash,
      codigo_usuario: 'PINOS-102',
      unidad: 'Apto 102',
      canal_notificacion_preferido: 'telefono',
      must_change_password: true,
    },
    {
      tenant_id: tenant1.id,
      building_id: buildingB.id,
      nombre: 'Mar\u00eda Propietaria',
      documento: '103',
      email: 'maria.propietaria.demo@activos.local',
      telefono: '3000000103',
      rol: 'user',
      estado: 'activo',
      password_hash: residentPasswordHash,
      codigo_usuario: 'BOSQUE-103',
      unidad: 'Casa 103',
      canal_notificacion_preferido: 'ambos',
      must_change_password: true,
    },
    {
      tenant_id: tenant1.id,
      building_id: buildingB.id,
      nombre: 'Jorge Empleado',
      documento: '104',
      email: 'jorge.empleado.demo@activos.local',
      telefono: '3000000104',
      rol: 'user',
      estado: 'activo',
      password_hash: residentPasswordHash,
      codigo_usuario: 'BOSQUE-104',
      unidad: 'Casa 104',
      canal_notificacion_preferido: 'email',
      must_change_password: true,
    },
    {
      tenant_id: tenant2.id,
      building_id: buildingC.id,
      nombre: 'Empresa A',
      documento: '105',
      email: 'empresa.a.demo@activos.local',
      telefono: '3000000105',
      rol: 'user',
      estado: 'activo',
      password_hash: residentPasswordHash,
      codigo_usuario: 'NORTE-105',
      unidad: 'Oficina 501',
      canal_notificacion_preferido: 'email',
      must_change_password: true,
    },
    {
      tenant_id: tenant2.id,
      building_id: buildingC.id,
      nombre: 'Empresa B',
      documento: '106',
      email: 'empresa.b.demo@activos.local',
      telefono: '3000000106',
      rol: 'user',
      estado: 'activo',
      password_hash: residentPasswordHash,
      codigo_usuario: 'NORTE-106',
      unidad: 'Oficina 502',
      canal_notificacion_preferido: 'telefono',
      must_change_password: true,
    },
  ]

  for (const resident of residentsData) {
    await prisma.user.create({ data: resident })
  }

  console.log('Residents created')

  // 5. Example Requests
  await prisma.request.create({
    data: {
      tenant_id: tenant1.id,
      building_id: buildingA.id,
      user_id: (await prisma.user.findFirst({ where: { documento: '101' } }))!.id,
      tipo_solicitud: 'reporte_dano',
      descripcion: 'Fuga de agua en el parqueadero 12',
    }
  })

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
