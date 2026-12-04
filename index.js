const express = require('express');
const fs = require('fs');
const center = express();
center.use(express.json());

function saveData() {
    const data = { halls, teachers, sessions };
    fs.writeFileSync('data.json', JSON.stringify(data));
}

function loadData() {
    if (!fs.existsSync('data.json')) {
        return { halls: [], teachers: [], sessions: [] };
    }
    try {
        return JSON.parse(fs.readFileSync('data.json', 'utf8'));
    } catch (err) {
        console.error('data.json is empty or broken');
        return { halls: [], teachers: [], sessions: [] };
    }
}


const saved = loadData();
let halls = saved.halls;
let teachers = saved.teachers;
let sessions = saved.sessions;


center.get('/health', (req, res) => {
    res.json({ ok: true });
});

center.get('/halls', (req, res) => {
    res.json(halls);
});

center.get('/teachers', (req, res) => {
    res.json(teachers);
});

center.get('/sessions', (req, res) => {
    res.json(sessions);
});

center.post('/halls', (req, res) => {
    const name = req.body.name;

    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'name is required' });
    }

    const cleanName = name.trim();
    const hall = {
        id: nextid++,
        name: cleanName
    };
    halls.push(hall);
    saveData();
    res.status(201).json(hall);
});

center.post('/teachers', (req, res) => {
    const name = req.body.name;

    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: "name is required" });
    }
    const cleanName = name.trim();
    const teacher = {
        id: nextTeacherId++,
        name: cleanName
    };
    teachers.push(teacher);
    saveData();
    res.status(201).json(teacher);
});

center.post('/sessions', (req, res) => {
    const teacherId = req.body.teacherId;
    const hallId = req.body.hallId;
    const start = req.body.start;
    const end = req.body.end;

    if (typeof teacherId !== 'number') {
        return res.status(400).json({ error: 'teacherId must be a number' });
    }

    if (typeof hallId !== 'number') {
        return res.status(400).json({ error: 'hallId must be a number' });
    }

    if (typeof start !== 'string' || !start.trim()) {
        return res.status(400).json({ error: 'start is required' });
    }

    if (typeof end !== 'string' || !end.trim()) {
        return res.status(400).json({ error: 'end is required' });
    }

    const teacher = teachers.find(t => teacherId === t.id);
    if (!teacher) {
        return res.status(404).json({ error: 'teacher not found' });
    }

    const hall = halls.find(h => hallId === h.id);
    if (!hall) {
        return res.status(404).json({ error: 'hall not found' });
    }


    const startDate = new Date(start);
    const endDate = new Date(end);

    const invalidStart = isNaN(startDate.getTime());
    const invalidEnd = isNaN(endDate.getTime());

    if (invalidStart || invalidEnd) {
        return res.status(400).json({ error: 'invalid date' });
    }

    if (startDate >= endDate) {
        return res.status(400).json({ error: 'start must be before end' });
    }

    const conflict = sessions.find(s => {
        const sameTeacher = s.teacherId === teacherId;
        const sameHall = s.hallId === hallId;
        const timeOverlap = startDate < new Date(s.end) && endDate > new Date(s.start);
        return (sameTeacher || sameHall) && timeOverlap;
    });

    if (conflict) {
        return res.status(409).json({ error: "time conflict" });
    }

    const session = {
        id: nextSessionId++,
        teacherId: teacherId,
        hallId: hallId,
        start: start,
        end: end
    };

    sessions.push(session);
    saveData();
    res.status(201).json(session);
});

center.delete('/sessions/:id',(req,res) => {
    const id = Number(req.params.id);

    const invalidId = (isNaN(id))
    if (invalidId) {
        return res.status(400).json({ error: "id must be a number" });
    }
    const index= sessions.findIndex(s => s.id === id);
    if (index === -1 ){
        return res.status(404).json({error:"session not found"});
    }
    sessions.splice(index, 1);
    saveData();
    res.status(204).send();
});

center.put('/sessions/:id' ,(req,res) => {
    const id = Number(req.params.id);
    const invalidId = (isNaN(id))
    if (invalidId) {
        return res.status(400).json({ error: "id must be a number" });
    }
    const sessionIndex = sessions.findIndex(s => s.id === id);
    if (sessionIndex === -1){
        return res.status(404).json({error:"session not found"});
    }

    const teacherId = req.body.teacherId;
    const hallId = req.body.hallId;
    const start = req.body.start;
    const end = req.body.end;

    if (typeof teacherId !== "number"){
        return res.status(400).json({error:"teacherId must be a number"});
    }

    if (typeof hallId !== "number"){
        return res.status(400).json({error:"hallId must be a number"});
    }

    if (typeof start !== "string" || !start.trim()){
        return res.status(400).json({error:"start is required "});
    }

    if (typeof end !== "string"|| !end.trim()){
        return res.status(400).json({error:"end is required"});
    }

    const teacher = teachers.find(t => t.id === teacherId);
    if (!teacher){
        return res.status(404).json({error:'teacher not found'});
    }

    const hall = halls.find (h => h.id === hallId);
    if (!hall){
        return res.status(404).json({error:"hall not found"});
    }

    const startDate = new Date(start);
    const endDate = new Date(end);

    const invalidStart = isNaN(startDate.getTime());
    const invalidEnd = isNaN(endDate.getTime());

    if (invalidStart || invalidEnd){
        return res.status(400).json({error:"invalid date"});
    }

    if (startDate >= endDate){
        return res.status(400).json({error:"start must be before end"});
    }

    const conflict = sessions.find(s => {
        const sameTeacher = s.teacherId === teacherId;
        const sameHall = s.hallId === hallId;
        const timeOverlap = startDate < new Date(s.end) && endDate > new Date(s.start);
        return (sameTeacher || sameHall) && timeOverlap && s.id !== id;
    });

    if (conflict) {
        return res.status(409).json({ error: "time conflict" });
    }

    sessions[sessionIndex] = {id :id, teacherId:teacherId, hallId:hallId, start:start, end:end};
    saveData();
    res.status(200).json(sessions[sessionIndex]);
});

let nextid = halls.length === 0 ? 1 : Math.max(...halls.map(h => h.id)) + 1;
let nextTeacherId = teachers.length === 0 ? 1 : Math.max(...teachers.map(t => t.id)) + 1;
let nextSessionId = sessions.length === 0 ? 1 : Math.max(...sessions.map(s => s.id)) + 1;

center.listen(3000, () => {
    console.log(" Center API is running on port 3000");
});