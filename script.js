let students = JSON.parse(localStorage.getItem("students")) || [];
let attendance = JSON.parse(localStorage.getItem("attendance")) || {};

function saveData() {
  localStorage.setItem("students", JSON.stringify(students));
  localStorage.setItem("attendance", JSON.stringify(attendance));
}

/* -------------------- LOAD STUDENTS -------------------- */
function loadStudents() {
  const table = document.getElementById("studentsTable");
  if (!table) return;

  table.innerHTML = `<tr><th>Name</th><th>Attendance</th><th>Actions</th></tr>`;

  students.forEach((student, index) => {
    table.innerHTML += `
      <tr>
        <td>${student}</td>
        <td>
          <button class="btn-present" onclick="markAttendance(${index}, 'Present')">P</button>
          <button class="btn-absent" onclick="markAttendance(${index}, 'Absent')">A</button>
        </td>
        <td>
          <button class="btn-edit" onclick="editStudent(${index})">Edit</button>
        </td>
      </tr>
    `;
  });
}

/* -------------------- ADD STUDENT -------------------- */
function addStudent() {
  const name = document.getElementById("studentName").value.trim();
  if (!name) return alert("Please enter a name!");

  students.push(name);
  saveData();
  loadStudents();

  document.getElementById("studentName").value = "";
}

/* -------------------- EDIT STUDENT -------------------- */
function editStudent(index) {
  const newName = prompt("Enter new name:", students[index]);
  if (!newName) return;

  students[index] = newName;
  saveData();
  loadStudents();
}

/* -------------------- MARK ATTENDANCE -------------------- */
function markAttendance(index, status) {
  const date = new Date().toLocaleDateString();

  if (!attendance[date]) attendance[date] = [];

  attendance[date].push({ name: students[index], status });

  saveData();
  showRecords();
}

/* -------------------- SHOW RECORDS -------------------- */
function showRecords() {
  const div = document.getElementById("records");
  if (!div) return;

  div.innerHTML = "";

  for (let date in attendance) {
    div.innerHTML += `<h3>${date}</h3>`;
    attendance[date].forEach((record) => {
      div.innerHTML += `<p>${record.name} — <strong>${record.status}</strong></p>`;
    });
  }
}

/* -------------------- DOWNLOAD PDF -------------------- */
async function downloadPDF() {
  const { PDFDocument, StandardFonts } = PDFLib;

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  let y = 750;
  page.drawText("Attendance Records", { x: 50, y, size: 18, font });

  y -= 30;

  for (let date in attendance) {
    page.drawText(date, { x: 50, y, size: 14 });
    y -= 20;

    attendance[date].forEach((rec) => {
      page.drawText(`${rec.name}: ${rec.status}`, { x: 70, y, size: 12 });
      y -= 14;
    });

    y -= 10;
  }

  const pdfBytes = await pdfDoc.save();

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([pdfBytes]));
  link.download = "attendance.pdf";
  link.click();
}

/* -------------------- INITIAL LOAD -------------------- */
loadStudents();
showRecords();
