const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Convert a local file to a Gemini-compatible inlineData part
 */
const fileToGenerativePart = (filePath, mimeType) => {
  const data = fs.readFileSync(filePath);
  return {
    inlineData: {
      data: data.toString('base64'),
      mimeType,
    },
  };
};

/**
 * Detect MIME type from file extension
 */
const getMimeType = (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
  };
  return map[ext] || 'image/jpeg';
};

/**
 * Run face recognition on classroom image against enrolled student profiles.
 * @param {string} classroomImagePath - Path to classroom photo
 * @param {Array} students - Array of { _id, name, profilePhoto } objects
 * @returns {Array} AI result: [{ studentId, studentName, seatArea, confidence, present }]
 */
const recognizeFaces = async (classroomImagePath, students) => {
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

  // Build image parts
  const classroomPart = fileToGenerativePart(
    classroomImagePath,
    getMimeType(classroomImagePath)
  );

  // Build prompt with student IDs labeled
  const studentLabels = students
    .filter((s) => s.profilePhoto)
    .map((s, i) => `Image ${i + 2}: Student ID="${s._id}", Name="${s.name}"`)
    .join('\n');

  const profileParts = students
    .filter((s) => s.profilePhoto)
    .map((s) => {
      const photoPath = path.join(__dirname, '../../uploads/profiles', path.basename(s.profilePhoto));
      if (!fs.existsSync(photoPath)) return null;
      return fileToGenerativePart(photoPath, getMimeType(photoPath));
    })
    .filter(Boolean);

  const studentsWithPhotos = students.filter((s) => s.profilePhoto);

  if (profileParts.length === 0) {
    // No profile photos — mark everyone absent
    return students.map((s) => ({
      studentId: s._id,
      studentName: s.name,
      seatArea: null,
      confidence: 0,
      present: false,
    }));
  }

  const prompt = `You are an AI attendance system performing face recognition.

You will receive:
- Image 1: A classroom photo showing students seated
${studentLabels}

Your task:
1. Analyze the classroom photo carefully
2. Compare each student profile photo against faces visible in the classroom
3. For each student, determine if their face appears in the classroom photo

Return ONLY a valid JSON array with NO explanation text:
[
  {
    "studentId": "<exact student ID from above>",
    "studentName": "<student name>",
    "seatArea": "<approximate location e.g. front-left, middle-center, back-right, row2-seat3>",
    "confidence": <number between 0.0 and 1.0>,
    "present": <true or false>
  }
]

Important rules:
- Include ALL ${studentsWithPhotos.length} students in the response
- Set present=false with confidence=0 for students not found in classroom
- Be conservative: only mark present=true if you are reasonably confident (>0.5)
- Return ONLY the JSON array, nothing else`;

  try {
    const result = await model.generateContent([prompt, classroomPart, ...profileParts]);
    const text = result.response.text().trim();

    // Extract JSON from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('No JSON array found in Gemini response');

    const aiResults = JSON.parse(jsonMatch[0]);

    // Merge with students who have no profile photo (mark absent)
    const studentsWithoutPhotos = students
      .filter((s) => !s.profilePhoto)
      .map((s) => ({
        studentId: s._id,
        studentName: s.name,
        seatArea: null,
        confidence: 0,
        present: false,
      }));

    return [...aiResults, ...studentsWithoutPhotos];
  } catch (err) {
    console.error('Gemini face recognition error:', err.message);
    // Fallback: mark everyone absent on error
    return students.map((s) => ({
      studentId: s._id,
      studentName: s.name,
      seatArea: null,
      confidence: 0,
      present: false,
    }));
  }
};

module.exports = { recognizeFaces };
