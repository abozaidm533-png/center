const express = require('express');
const center = express();
center.use(express.json());
const halls = [];
const teachers = [];
const sessions = [];

center.get('/health', (req, res) => {
    res.json({ ok: true });
});

center.get('/halls', (req, res) => {
    res.json(halls);
});

center.get('/teachers', (req, res)=> {
    res.json(teachers);
});

center.get('/sessions', (req, res)=> {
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
    res.status(201).json(hall);
});


center.post('/teachers', (req, res) => {
    const name = req.body.name;

    if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({error: "name is required"});
    }
    const cleanName = name.trim();
    const teacher = {
        id : nextTeacherId++,
        name: cleanName
    };
    teachers.push(teacher);
    res.status(201).json(teacher);
});

center.post('/sessions', (req, res)=> {
    const teacherId = req.body.teacherId;
    const hallId = req.body.hallId;
    const start = req.body.start;
    const end = req.body.end;
    
    if (typeof teacherId !== 'number'){
        return res.status(400).json({error:'num is required'});
    }

    if (typeof hallId !== 'number'){
        return res.status(400).json({error:'num is required'});
    }

    if (typeof start !== 'string' || !start.trim()){
        return res.status(400).json({error:'txt is required'});
    }

    if (typeof end !== 'string' || !end.trim()){
        return res.status(400).json({error:'txt is required'});
    }

    const teacher = teachers.find(t => teacherId === t.id);

    if (!teacher){
        return res.status(404).json({error:'teacher not found'});
    }

    const hall = halls.find(h => hallId === h.id);

    if (!hall){
        return res.status(404).json({error:'hall not found'});
    }




    const startDate = new Date(start);
    const endDate = new Date(end);

    const invalidStart = isNaN(startDate.getTime());
    const invalidEnd = isNaN(endDate.getTime()); 

    if (invalidStart || invalidEnd) {
        return res.status(400).json({error:'invalid date'});
    }

    if (startDate >= endDate){ 
        return res.status(400).json({error:'start must be before end'});
    }

    const conflict = sessions.find(s => {
        const sameTeacher = s.teacherId ===teacherId;
        const sameHall = s.hallId ===hallId;
        const timeOverlap = startDate < new Date(s.end) && endDate > new Date(s.start);
        return (sameTeacher || sameHall) && timeOverlap;
    });

    if (conflict){
        return res.status(409).json({error:"time conflict"});
    }

    const session = {
        id: nextSessionId++,
        teacherId: teacherId,
        hallId: hallId,
        start: start,
        end: end
    };

    sessions.push(session);
    res.status(201).json(session);
});

let nextid = 1;
let nextTeacherId = 1;
let nextSessionId = 1;

center.listen(3000, () => {
    console.log(" Center API is running on port 3000");
});