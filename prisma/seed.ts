import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding data...')

  // 1. Tenants (Clientes)
  const tenant1 = await prisma.tenant.create({
    data: {
      nombre_cliente: 'Inmobiliaria Alfa',
      tipo_cliente: 'residencial',
    },
  })

  const tenant2 = await prisma.tenant.create({
    data: {
      nombre_cliente: 'Administración Global',
      tipo_cliente: 'comercial',
    },
  })

  console.log('Tenants created')

  // 2. Buildings (Edificios)
  const buildingA = await prisma.building.create({
    data: {
      tenant_id: tenant1.id,
      nombre: 'Edificio Los Pinos',
      direccion: 'Calle 100 # 15-20',
      ciudad: 'Bogotá',
    },
  })

  const buildingB = await prisma.building.create({
    data: {
      tenant_id: tenant1.id,
      nombre: 'Conjunto Residencial El Bosque',
      direccion: 'Carrera 7 # 120-10',
      ciudad: 'Bogotá',
    },
  })

  const buildingC = await prisma.building.create({
    data: {
      tenant_id: tenant2.id,
      nombre: 'Torre Empresarial Norte',
      direccion: 'Avenida 9 # 116-30',
      ciudad: 'Medellín',
    },
  })

  console.log('Buildings created')

  // 3. Admin Users
  await prisma.user.create({
    data: {
      tenant_id: tenant1.id,
      building_id: buildingA.id,
      nombre: 'Carlos Admin Pinos',
      documento: '10001000',
      email: 'admin.pinos@alfa.com',
      rol: 'admin',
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
    },
  })

  await prisma.user.create({
    data: {
      tenant_id: tenant2.id,
      building_id: buildingC.id,
      nombre: 'Juan Admin Empresa',
      documento: '30003000',
      email: 'admin.norte@global.com',
      rol: 'admin',
    },
  })

  console.log('Admins created')

  // 4. Resident Users (6 Residents)
  const residentsData = [
    { tenant_id: tenant1.id, building_id: buildingA.id, nombre: 'Ana Residente', documento: '101', rol: 'user' },
    { tenant_id: tenant1.id, building_id: buildingA.id, nombre: 'Luis Residente', documento: '102', rol: 'user' },
    { tenant_id: tenant1.id, building_id: buildingB.id, nombre: 'María Propietaria', documento: '103', rol: 'user' },
    { tenant_id: tenant1.id, building_id: buildingB.id, nombre: 'Jorge Empleado', documento: '104', rol: 'user' },
    { tenant_id: tenant2.id, building_id: buildingC.id, nombre: 'Empresa A', documento: '105', rol: 'user' },
    { tenant_id: tenant2.id, building_id: buildingC.id, nombre: 'Empresa B', documento: '106', rol: 'user' }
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
