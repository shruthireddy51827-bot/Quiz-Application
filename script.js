
// ==========================================
// QUIZ MASTER - STUDENT & TEACHER MANAGEMENT
// ==========================================

// Existing sample quiz questions
const quizData = {
    Java: [
        { q: "Which keyword is used to create a class in Java?", options: ["class", "create", "object", "define"], answer: 0, explanation: "The class keyword declares a class." },
        { q: "Which method is the starting point of a Java program?", options: ["start()", "main()", "run()", "begin()"], answer: 1, explanation: "The main() method is the entry point." },
        { q: "Which concept allows one class to acquire another class properties?", options: ["Encapsulation", "Polymorphism", "Inheritance", "Abstraction"], answer: 2, explanation: "Inheritance allows a class to acquire another class's properties." },
        { q: "Which keyword creates an object in Java?", options: ["this", "new", "static", "void"], answer: 1, explanation: "The new keyword creates objects." },
        { q: "Java is a ______ programming language.", options: ["Platform dependent", "Machine only", "Platform independent", "Assembly"], answer: 2, explanation: "Java bytecode runs on different platforms using the JVM." }
    ],

    Python: [
        { q: "Which symbol is used for comments in Python?", options: ["//", "#", "/*", "$"], answer: 1, explanation: "The # symbol is used for single-line comments." },
        { q: "Which function displays output in Python?", options: ["show()", "display()", "print()", "output()"], answer: 2, explanation: "The print() function displays output." },
        { q: "Which data type stores True or False?", options: ["String", "Boolean", "Integer", "Float"], answer: 1, explanation: "Boolean stores True or False values." },
        { q: "Which brackets create a list?", options: ["{}", "()", "[]", "<>"], answer: 2, explanation: "Square brackets create lists." },
        { q: "Which keyword defines a function?", options: ["function", "define", "def", "fun"], answer: 2, explanation: "The def keyword defines a function." }
    ],

    DBMS: [
        { q: "What is the full form of DBMS?", options: ["Data Base Management System", "Digital Base Management System", "Data Backup Management System", "Database Machine System"], answer: 0, explanation: "DBMS means Database Management System." },
        { q: "Which language is used to query databases?", options: ["HTML", "SQL", "CSS", "JavaScript"], answer: 1, explanation: "SQL is used to manage and query databases." },
        { q: "Which key uniquely identifies a record?", options: ["Foreign Key", "Primary Key", "Duplicate Key", "Secondary Key"], answer: 1, explanation: "A primary key uniquely identifies each record." },
        { q: "Which command retrieves data from a table?", options: ["GET", "OPEN", "SELECT", "DISPLAY"], answer: 2, explanation: "SELECT retrieves data from a table." },
        { q: "Which command removes a table?", options: ["DELETE", "DROP", "REMOVE", "CLEAR"], answer: 1, explanation: "DROP TABLE removes a table." }
    ]
};

// ==========================================
// GLOBAL VARIABLES
// ==========================================

let student = null;
let teacher = null;
let questions = [];
let currentQuestion = 0;
let selectedAnswers = [];
let timeLeft = 60;
let timerInterval = null;
let currentSubject = "";
let currentQuiz = null;
let questionDraft = [];

// ==========================================
// LOCAL STORAGE HELPERS
// ==========================================

function getStudents() {
    return JSON.parse(localStorage.getItem("students") || "[]");
}

function getTeachers() {
    return JSON.parse(localStorage.getItem("teachers") || "[]");
}

function getPublishedQuizzes() {
    return JSON.parse(localStorage.getItem("publishedQuizzes") || "[]");
}

function getHistory() {
    if (!student) return [];

    return JSON.parse(
        localStorage.getItem("quizHistory_" + student.usn) || "[]"
    );
}

// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageId) {
    const pages = [
        "homePage",
        "studentRegisterPage",
        "studentLoginPage",
        "teacherRegisterPage",
        "teacherLoginPage",
        "dashboard",
        "teacherDashboard",
        "quizPage",
        "resultPage"
    ];

    pages.forEach(id => {
        document.getElementById(id).classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");
}

// ==========================================
// STUDENT REGISTRATION AND LOGIN
// ==========================================

function registerStudent() {
    const name = document.getElementById("studentName").value.trim();
    const usn = document.getElementById("usn").value.trim().toUpperCase();
    const branch = document.getElementById("branch").value.trim();
    const semester = document.getElementById("semester").value;
    const password = document.getElementById("studentPassword").value;

    if (!name || !usn || !branch || !semester || !password) {
        alert("Please fill all student details!");
        return;
    }

    const students = getStudents();

    if (students.some(s => s.usn === usn)) {
        alert("This USN is already registered. Please login.");
        return;
    }

    const newStudent = { name, usn, branch, semester, password };

    students.push(newStudent);
    localStorage.setItem("students", JSON.stringify(students));

    student = newStudent;
    localStorage.setItem("quizStudent", JSON.stringify(student));

    showDashboard();
    alert("Student registration successful!");
}

function loginStudent() {
    const usn = document.getElementById("loginUSN").value.trim().toUpperCase();
    const password = document.getElementById("loginStudentPassword").value;

    const found = getStudents().find(
        s => s.usn === usn && s.password === password
    );

    if (!found) {
        alert("Invalid USN or password!");
        return;
    }

    student = found;
    localStorage.setItem("quizStudent", JSON.stringify(student));
    showDashboard();
}

// ==========================================
// TEACHER REGISTRATION AND LOGIN
// ==========================================

function registerTeacher() {
    const name = document.getElementById("teacherName").value.trim();
    const email = document.getElementById("teacherEmail").value.trim().toLowerCase();
    const subject = document.getElementById("teacherSubject").value.trim();
    const password = document.getElementById("teacherPassword").value;

    if (!name || !email || !subject || !password) {
        alert("Please fill all teacher details!");
        return;
    }

    const teachers = getTeachers();

    if (teachers.some(t => t.email === email)) {
        alert("Teacher already registered. Please login.");
        return;
    }

    const newTeacher = { name, email, subject, password };

    teachers.push(newTeacher);
    localStorage.setItem("teachers", JSON.stringify(teachers));

    teacher = newTeacher;
    localStorage.setItem("quizTeacher", JSON.stringify(teacher));

    showTeacherDashboard();
    alert("Teacher registration successful!");
}

function loginTeacher() {
    const email = document.getElementById("loginTeacherEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginTeacherPassword").value;

    const found = getTeachers().find(
        t => t.email === email && t.password === password
    );

    if (!found) {
        alert("Invalid email or password!");
        return;
    }

    teacher = found;
    localStorage.setItem("quizTeacher", JSON.stringify(teacher));

    showTeacherDashboard();
}

// ==========================================
// STUDENT DASHBOARD
// ==========================================

function showDashboard() {
    if (!student) return;

    showPage("dashboard");

    document.getElementById("welcomeName").textContent = student.name;

    updateDashboard();
    displayAvailableQuizzes();
}

function updateDashboard() {
    const history = getHistory();

    document.getElementById("totalQuizzes").textContent = history.length;

    const best = history.length
        ? Math.max(...history.map(item => item.score))
        : 0;

    document.getElementById("bestScore").textContent = best;

    const historyBox = document.getElementById("history");
    historyBox.innerHTML = "";

    if (history.length === 0) {
        historyBox.textContent = "No quizzes attended yet.";
        return;
    }

    history.slice().reverse().forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";

        div.textContent =
            item.subject + " - " + item.score + "/" +
            item.total + " (" + item.percentage + "%) - " + item.date;

        historyBox.appendChild(div);
    });
}

// ==========================================
// DISPLAY AVAILABLE QUIZZES
// ==========================================

function displayAvailableQuizzes() {
    const box = document.getElementById("availableQuizzes");
    box.innerHTML = "";

    // Built-in quizzes
    Object.keys(quizData).forEach(subject => {
        const card = document.createElement("div");
        card.className = "history-item";

        const title = document.createElement("h3");
        title.textContent = subject + " Practice Quiz";

        const button = document.createElement("button");
        button.textContent = "Start Quiz";
        button.onclick = () => startQuiz(subject);

        card.append(title, button);
        box.appendChild(card);
    });

    // Teacher-created quizzes
    const published = getPublishedQuizzes();

    published.forEach(quiz => {
        const card = document.createElement("div");
        card.className = "history-item";

        const title = document.createElement("h3");
        title.textContent = quiz.title;

        const details = document.createElement("p");
        details.textContent =
            quiz.subject + " | " + quiz.difficulty +
            " | " + quiz.duration + " minutes";

        const button = document.createElement("button");
        button.textContent = "Attend Quiz";
        button.onclick = () => startTeacherQuiz(quiz.id);

        card.append(title, details, button);
        box.appendChild(card);
    });
}

// ==========================================
// TEACHER DASHBOARD
// ==========================================

function showTeacherDashboard() {
    if (!teacher) return;

    showPage("teacherDashboard");

    document.getElementById("teacherWelcome").textContent = teacher.name;

    displayTeacherQuizzes();
}

function displayTeacherQuizzes() {
    const allQuizzes = getPublishedQuizzes();

    const myQuizzes = allQuizzes.filter(
        q => q.teacherEmail === teacher.email
    );

    document.getElementById("teacherQuizCount").textContent = myQuizzes.length;

    document.getElementById("teacherQuestionCount").textContent =
        myQuizzes.reduce((sum, q) => sum + q.questions.length, 0);

    const box = document.getElementById("teacherQuizList");
    box.innerHTML = "";

    if (myQuizzes.length === 0) {
        box.textContent = "You have not created any quizzes yet.";
        return;
    }

    myQuizzes.forEach(quiz => {
        const card = document.createElement("div");
        card.className = "history-item";

        const title = document.createElement("h3");
        title.textContent = quiz.title;

        const info = document.createElement("p");
        info.textContent =
            quiz.subject + " | " + quiz.questions.length + " questions";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete Quiz";
        deleteBtn.onclick = () => deleteQuiz(quiz.id);

        card.append(title, info, deleteBtn);
        box.appendChild(card);
    });
}

// ==========================================
// TEACHER: ADD QUESTIONS
// ==========================================

function addQuestion() {
    const question = document.getElementById("newQuestion").value.trim();

    const options = [
        document.getElementById("optionA").value.trim(),
        document.getElementById("optionB").value.trim(),
        document.getElementById("optionC").value.trim(),
        document.getElementById("optionD").value.trim()
    ];

    const answer = document.getElementById("correctAnswer").value;

    if (!question || options.some(option => !option) || answer === "") {
        alert("Please enter the question, all four options and correct answer!");
        return;
    }

    questionDraft.push({
        q: question,
        options: options,
        answer: Number(answer),
        explanation: "Correct answer: " + options[Number(answer)]
    });

    document.getElementById("newQuestion").value = "";
    document.getElementById("optionA").value = "";
    document.getElementById("optionB").value = "";
    document.getElementById("optionC").value = "";
    document.getElementById("optionD").value = "";
    document.getElementById("correctAnswer").value = "";

    displayQuestionDraft();

    alert("Question added successfully!");
}

function displayQuestionDraft() {
    const box = document.getElementById("questionDraftList");
    box.innerHTML = "";

    questionDraft.forEach((q, index) => {
        const div = document.createElement("div");
        div.className = "history-item";
        div.textContent = (index + 1) + ". " + q.q;
        box.appendChild(div);
    });
}

// ==========================================
// TEACHER: PUBLISH QUIZ
// ==========================================

function publishQuiz() {
    const title = document.getElementById("newQuizTitle").value.trim();
    const subject = document.getElementById("newQuizSubject").value;
    const difficulty = document.getElementById("newQuizDifficulty").value;
    const duration = Number(document.getElementById("newQuizDuration").value);

    if (!title || !subject || !difficulty || !duration) {
        alert("Please enter quiz title, subject, difficulty and duration!");
        return;
    }

    if (duration < 1) {
        alert("Duration must be at least one minute.");
        return;
    }

    if (questionDraft.length === 0) {
        alert("Please add at least one question!");
        return;
    }

    const quizzes = getPublishedQuizzes();

    const newQuiz = {
        id: Date.now(),
        title,
        subject,
        difficulty,
        duration,
        questions: [...questionDraft],
        teacherEmail: teacher.email
    };

    quizzes.push(newQuiz);

    localStorage.setItem("publishedQuizzes", JSON.stringify(quizzes));

    questionDraft = [];
    document.getElementById("newQuizTitle").value = "";
    document.getElementById("newQuizSubject").value = "";
    document.getElementById("newQuizDifficulty").value = "";
    document.getElementById("newQuizDuration").value = "";
    displayQuestionDraft();

    displayTeacherQuizzes();

    alert("Quiz published successfully! Students can now attend it.");
}

// ==========================================
// TEACHER: DELETE QUIZ
// ==========================================

function deleteQuiz(id) {
    if (!confirm("Are you sure you want to delete this quiz?")) return;

    const quizzes = getPublishedQuizzes().filter(
        q => !(q.id === id && q.teacherEmail === teacher.email)
    );

    localStorage.setItem("publishedQuizzes", JSON.stringify(quizzes));

    displayTeacherQuizzes();
    alert("Quiz deleted successfully!");
}

// ==========================================
// START BUILT-IN QUIZ
// ==========================================

function startQuiz(subject) {
    currentSubject = subject;
    currentQuiz = null;
    questions = quizData[subject];

    beginQuiz(60);
}

// ==========================================
// START TEACHER-CREATED QUIZ
// ==========================================

function startTeacherQuiz(id) {
    const quiz = getPublishedQuizzes().find(q => q.id === id);

    if (!quiz) {
        alert("Quiz not found!");
        return;
    }

    currentQuiz = quiz;
    currentSubject = quiz.title;
    questions = quiz.questions;

    beginQuiz(quiz.duration * 60);
}

// ==========================================
// COMMON QUIZ START
// ==========================================

function beginQuiz(duration) {
    currentQuestion = 0;
    selectedAnswers = new Array(questions.length).fill(null);

    showPage("quizPage");

    document.getElementById("quizTitle").textContent =
        currentSubject + " Quiz";

    timeLeft = duration;
    document.getElementById("timer").textContent = timeLeft;

    showQuestion();

    clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        timeLeft--;

        document.getElementById("timer").textContent = timeLeft;

        if (timeLeft <= 0) {
            finishQuiz();
        }
    }, 1000);
}

// ==========================================
// DISPLAY QUESTION
// ==========================================

function showQuestion() {
    const q = questions[currentQuestion];

    document.getElementById("questionNumber").textContent =
        "Question " + (currentQuestion + 1) +
        " of " + questions.length;

    document.getElementById("question").textContent = q.q;

    const optionsBox = document.getElementById("options");
    optionsBox.innerHTML = "";

    q.options.forEach((option, index) => {
        const button = document.createElement("button");

        button.className = "option";
        button.textContent = option;

        if (selectedAnswers[currentQuestion] === index) {
            button.classList.add("selected");
        }

        button.onclick = () => selectAnswer(index);

        optionsBox.appendChild(button);
    });

    document.getElementById("nextBtn").textContent =
        currentQuestion === questions.length - 1
            ? "Submit Quiz"
            : "Next Question";
}

// ==========================================
// SELECT ANSWER
// ==========================================

function selectAnswer(index) {
    selectedAnswers[currentQuestion] = index;

    const buttons = document.querySelectorAll(".option");

    buttons.forEach((button, i) => {
        button.classList.toggle("selected", i === index);
    });
}

// ==========================================
// NEXT QUESTION
// ==========================================

function nextQuestion() {
    if (selectedAnswers[currentQuestion] === null) {
        alert("Please select an answer!");
        return;
    }

    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        showQuestion();
    } else {
        finishQuiz();
    }
}

// ==========================================
// FINISH QUIZ AND CALCULATE RESULT
// ==========================================

function finishQuiz() {
    if (!questions.length) return;

    clearInterval(timerInterval);

    let score = 0;

    questions.forEach((q, i) => {
        if (selectedAnswers[i] === q.answer) {
            score++;
        }
    });

    const percentage = Math.round(
        (score / questions.length) * 100
    );

    const history = getHistory();

    history.push({
        subject: currentSubject,
        score,
        total: questions.length,
        percentage,
        date: new Date().toLocaleDateString()
    });

    localStorage.setItem(
        "quizHistory_" + student.usn,
        JSON.stringify(history)
    );

    showPage("resultPage");

    document.getElementById("score").textContent =
        score + " / " + questions.length;

    document.getElementById("percentage").textContent =
        "Your percentage: " + percentage + "%";

    showReview();
}

// ==========================================
// ANSWER REVIEW
// ==========================================

function showReview() {
    const reviewBox = document.getElementById("review");
    reviewBox.innerHTML = "";

    questions.forEach((q, i) => {
        const div = document.createElement("div");
        div.className = "review-item";

        const chosen = selectedAnswers[i];

        const status = document.createElement("strong");
        status.textContent =
            chosen === q.answer ? "Correct" : "Incorrect";

        const result = document.createElement("p");
        result.textContent =
            "Your answer: " +
            (chosen === null ? "Not answered" : q.options[chosen]);

        const correct = document.createElement("p");
        correct.textContent = "Correct answer: " + q.options[q.answer];

        const explanation = document.createElement("p");
        explanation.textContent =
            "Explanation: " + (q.explanation || "See the correct answer above.");

        div.append(status, result, correct, explanation);
        reviewBox.appendChild(div);
    });
}

// ==========================================
// RETURN TO STUDENT DASHBOARD
// ==========================================

function goDashboard() {
    showDashboard();
}

// ==========================================
// LOGOUT
// ==========================================

function logout() {
    clearInterval(timerInterval);

    student = null;
    localStorage.removeItem("quizStudent");

    showPage("homePage");
}

function teacherLogout() {
    teacher = null;
    questionDraft = [];

    localStorage.removeItem("quizTeacher");

    showPage("homePage");
}

// ==========================================
// RESTORE LOGIN AFTER REFRESH
// ==========================================

window.onload = function () {
    const savedStudent = localStorage.getItem("quizStudent");
    const savedTeacher = localStorage.getItem("quizTeacher");

    if (savedStudent) {
        student = JSON.parse(savedStudent);
        showDashboard();
    } else if (savedTeacher) {
        teacher = JSON.parse(savedTeacher);
        showTeacherDashboard();
    } else {
        showPage("homePage");
    }
};
