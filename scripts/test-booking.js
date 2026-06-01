async function testBooking() {
  console.log('Sending mock appointment request to local server...');
  try {
    // 1. Get services to find a valid service ID
    const serviceRes = await fetch('http://localhost:3001/api/services');
    if (!serviceRes.ok) {
      throw new Error(`Failed to fetch services: ${serviceRes.statusText}`);
    }
    const services = await serviceRes.json();
    if (!services || services.length === 0) {
      throw new Error('No services found in database. Run db:setup first.');
    }
    const targetService = services[0];
    console.log(`Selected service: ${targetService.name} (${targetService._id || targetService.id})`);

    // 2. Submit booking appointment with an invalid UUID-style userId
    const response = await fetch('http://localhost:3001/api/appointments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId: '00000000-0000-0000-0000-000000000000', // invalid hex
        email: 'test.guest@example.com',
        firstName: 'Test',
        lastName: 'Guest',
        phone: '+1 850-222-3333',
        password: 'password123',
        serviceId: targetService._id || targetService.id,
        serviceName: targetService.name,
        appointmentDate: '2026-06-15',
        appointmentTime: '10:30 AM',
        notes: 'Test booking with UUID userId'
      })
    });

    console.log('Response status:', response.status);
    const data = await response.json();
    console.log('Response body:', JSON.stringify(data, null, 2));

    if (response.ok) {
      console.log('SUCCESS: Appointment created successfully without casting errors!');
    } else {
      console.log('FAILURE: Booking failed.');
    }
  } catch (error) {
    console.error('Error during test:', error);
  }
}

testBooking();
