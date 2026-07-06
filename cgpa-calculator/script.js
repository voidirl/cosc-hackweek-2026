class Subject {
    constructor(credits, grade) {
        this.credits = credits;
        this.grade = grade;
    }
}

class Semester {
    constructor() {
        this.subjects = [];
    }
    addSubject(credits, grade) {
        let newSubject = new Subject(credits, grade);
        this.subjects.push(newSubject);
    }
    getGPA() {
        let totalPoints = 0;
        let totalCredits = 0;
        for (let i = 0; i < this.subjects.length; i++) {
            let sub = this.subjects[i];
            totalPoints += sub.credits * sub.grade;
            totalCredits += sub.credits;
        }
        return totalPoints / totalCredits;
    }
}

class Tracker {
    constructor() {
        this.semesters = [];
    }
    addSemester(semester) {
        this.semesters.push(semester);
    }
    getCGPA() {
        let totalPoints = 0;
        let totalCredits = 0;
        for (let i = 0; i < this.semesters.length; i++) {
            let sem = this.semesters[i];
            let semGPA = sem.getGPA();
            let semCredits = 0;
            for (let j = 0; j < sem.subjects.length; j++) {
                semCredits += sem.subjects[j].credits;
            }
            totalPoints += semGPA * semCredits;
            totalCredits += semCredits;
        }
        return totalPoints / totalCredits;
    }
}

let tracker = new Tracker();
let currentSemester = new Semester();

const addSubjectBtn = document.getElementById("addSubjectBtn");
const finishSemBtn = document.getElementById("finishSemBtn");

addSubjectBtn.addEventListener("click", function () {
    let credits = Number(document.getElementById("creditsInput").value);
    let grade = Number(document.getElementById("gradeInput").value);

    currentSemester.addSubject(credits, grade);

    let li = document.createElement("li");
    li.textContent = `Credits: ${credits}, Grade: ${grade}`;
    document.getElementById("subjectlist").appendChild(li);

    document.getElementById("gpaDisplay").textContent = currentSemester.getGPA().toFixed(2);
});

finishSemBtn.addEventListener("click", function () {
    if (currentSemester.subjects.length === 0) {
        alert("Please add at least one subject before finishing the semester.");
        return;
    }
    tracker.addSemester(currentSemester);
    document.getElementById("cgpaDisplay").textContent = tracker.getCGPA().toFixed(2);

    currentSemester = new Semester();
    document.getElementById("subjectlist").innerHTML = "";
    document.getElementById("gpaDisplay").textContent = "-";
});

function calculateWhatIf() {
    let futureCredits = Number(document.getElementById("whatIfCredits").value);
    let futureGPA = Number(document.getElementById("whatIfGPA").value);

    let whatIfTracker = new Tracker();

    for (let i = 0; i < tracker.semesters.length; i++) {
        whatIfTracker.addSemester(tracker.semesters[i]);
    }

    let futureSemester = new Semester();
    futureSemester.addSubject(futureCredits, futureGPA);
    whatIfTracker.addSemester(futureSemester);

    document.getElementById("whatIfResult").textContent = whatIfTracker.getCGPA().toFixed(2);
}