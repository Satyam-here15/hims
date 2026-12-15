import {
  createDoctorSchema,
  updateDoctorSchema,
} from "../validators/doctorValidator.js";

const validDoctor = {
  name: "Dr. Demo Sharma",
  department: "Cardiology",
  specialization: "Cardiologist",
  qualification: "MBBS, MD",
  experience: 12,
  phone: "9000000003",
  email: "doctor@example.com",
  consultationFee: 800,
  consultationDuration: 30,

  availability: [
    {
      day: "Monday",
      startTime: "09:00",
      endTime: "13:00",
    },
  ],
};

const tests = [
  {
    name: "Valid doctor",
    schema: createDoctorSchema,
    data: validDoctor,
    expected: true,
  },
  {
    name: "Invalid phone number",
    schema: createDoctorSchema,
    data: {
      ...validDoctor,
      phone: "12345",
    },
    expected: false,
  },
  {
    name: "Negative consultation fee",
    schema: createDoctorSchema,
    data: {
      ...validDoctor,
      consultationFee: -500,
    },
    expected: false,
  },
  {
    name: "Invalid consultation duration",
    schema: createDoctorSchema,
    data: {
      ...validDoctor,
      consultationDuration: 0,
    },
    expected: false,
  },
  {
    name: "Invalid working hours",
    schema: createDoctorSchema,
    data: {
      ...validDoctor,
      availability: [
        {
          day: "Monday",
          startTime: "15:00",
          endTime: "09:00",
        },
      ],
    },
    expected: false,
  },
  {
    name: "Duplicate working days",
    schema: createDoctorSchema,
    data: {
      ...validDoctor,
      availability: [
        ...validDoctor.availability,
        ...validDoctor.availability,
      ],
    },
    expected: false,
  },
  {
    name: "Partial doctor update",
    schema: updateDoctorSchema,
    data: {
      consultationFee: 1000,
    },
    expected: true,
  },
  {
    name: "Empty update",
    schema: updateDoctorSchema,
    data: {},
    expected: false,
  },
];

let passed = 0;

for (const test of tests) {
  const result = test.schema.safeParse(test.data);

  const success = result.success === test.expected;

  if (success) {
    passed++;
    console.log(`PASS: ${test.name}`);
  } else {
    console.log(`FAIL: ${test.name}`);
    console.log(result);
  }
}

console.log(`\n${passed}/${tests.length} tests passed`);

const partialUpdate = updateDoctorSchema.safeParse({
  consultationFee: 1000,
});

console.log("\nParsed partial update:");
console.log(partialUpdate.data);

if (
  passed !== tests.length ||
  !partialUpdate.success ||
  Object.keys(partialUpdate.data).length !== 1
) {
  process.exitCode = 1;
}