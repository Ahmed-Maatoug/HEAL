'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Box, Paper, Typography, Button, List, ListItem, ListItemText, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem, Alert, Chip, Divider, Accordion, AccordionSummary, AccordionDetails, FormControlLabel, Switch } from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, ExpandMore as ExpandMoreIcon, School as SourceIcon } from '@mui/icons-material';
import { PageHeader } from '@/components/ui/PageHeader';
import {
  useGetExamQuery, useGetQuestionsByExamQuery, useCreateQuestionMutation, useUpdateQuestionMutation, useDeleteQuestionMutation,
  useGetAnswersByQuestionQuery, useCreateAnswerMutation, useUpdateAnswerMutation, useDeleteAnswerMutation, useUpdateAnswerSourceMutation,
  useGetChaptersQuery, useGetLessonsQuery
} from '@/api/client';
import { Question, Answer, QuestionType } from '@/types';

export default function ExamDetailPage() {
  const { id } = useParams();
  const examId = Number(id);

  const { data: exam, isLoading: examLoading } = useGetExamQuery(examId);
  const { data: questionsData, refetch: refetchQuestions } = useGetQuestionsByExamQuery(examId);
  const { data: chapters } = useGetChaptersQuery({ page: 1, pageSize: 200 });
  const { data: lessons } = useGetLessonsQuery({ page: 1, pageSize: 500 });

  const [createQuestion] = useCreateQuestionMutation();
  const [updateQuestion] = useUpdateQuestionMutation();
  const [deleteQuestion] = useDeleteQuestionMutation();
  const [createAnswer] = useCreateAnswerMutation();
  const [updateAnswer] = useUpdateAnswerMutation();
  const [deleteAnswer] = useDeleteAnswerMutation();
  const [updateAnswerSource] = useUpdateAnswerSourceMutation();

  const [questionDialog, setQuestionDialog] = useState(false);
  const [editQuestion, setEditQuestion] = useState<Question | null>(null);
  const [questionForm, setQuestionForm] = useState<{ questionText: string; questionTextAr: string; questionType: QuestionType; explanation: string; sequence: number }>({ questionText: '', questionTextAr: '', questionType: 'SINGLE_CHOICE', explanation: '', sequence: 0 });

  const [answerDialog, setAnswerDialog] = useState(false);
  const [answerQuestionId, setAnswerQuestionId] = useState<number | null>(null);
  const [editAnswer, setEditAnswer] = useState<Answer | null>(null);
  const [answerForm, setAnswerForm] = useState({ answerText: '', answerTextAr: '', isCorrect: false, explanation: '', sequence: 0, sourceLessonId: 0, sourceChapterId: 0 });

  const [error, setError] = useState('');

  const handleCreateQuestion = () => {
    setEditQuestion(null);
    setQuestionForm({ questionText: '', questionTextAr: '', questionType: 'SINGLE_CHOICE', explanation: '', sequence: (questionsData?.length || 0) + 1 });
    setQuestionDialog(true);
  };

  const handleEditQuestion = (q: Question) => {
    setEditQuestion(q);
    setQuestionForm({ questionText: q.questionText, questionTextAr: q.questionTextAr || '', questionType: q.questionType, explanation: q.explanation || '', sequence: q.sequence });
    setQuestionDialog(true);
  };

  const handleDeleteQuestion = async (q: Question) => {
    if (confirm(`Delete question "${q.questionText.substring(0, 50)}..."?`)) {
      await deleteQuestion(q.id);
      refetchQuestions();
    }
  };

  const handleSubmitQuestion = async () => {
    setError('');
    try {
      if (editQuestion) {
        await updateQuestion({ id: editQuestion.id, ...questionForm }).unwrap();
      } else {
        await createQuestion({ examId, ...questionForm }).unwrap();
      }
      setQuestionDialog(false);
      refetchQuestions();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    }
  };

  const handleCreateAnswer = (questionId: number) => {
    setAnswerQuestionId(questionId);
    setEditAnswer(null);
    setAnswerForm({ answerText: '', answerTextAr: '', isCorrect: false, explanation: '', sequence: 0, sourceLessonId: 0, sourceChapterId: 0 });
    setAnswerDialog(true);
  };

  const handleEditAnswer = (a: Answer) => {
    setAnswerQuestionId(a.questionId);
    setEditAnswer(a);
    setAnswerForm({
      answerText: a.answerText, answerTextAr: a.answerTextAr || '',
      isCorrect: a.isCorrect, explanation: a.explanation || '', sequence: a.sequence,
      sourceLessonId: a.sourceLessonId || 0, sourceChapterId: a.sourceChapterId || 0
    });
    setAnswerDialog(true);
  };

  const handleDeleteAnswer = async (a: Answer) => {
    if (confirm('Delete this answer?')) {
      await deleteAnswer(a.id);
      refetchQuestions();
    }
  };

  const handleSubmitAnswer = async () => {
    setError('');
    try {
      const payload = {
        questionId: answerQuestionId!,
        answerText: answerForm.answerText,
        answerTextAr: answerForm.answerTextAr,
        isCorrect: answerForm.isCorrect,
        explanation: answerForm.explanation,
        sequence: answerForm.sequence,
      };

      let answerId: number;
      if (editAnswer) {
        await updateAnswer({ id: editAnswer.id, ...payload }).unwrap();
        answerId = editAnswer.id;
      } else {
        const result = await createAnswer(payload).unwrap();
        answerId = result.id;
      }

      // Update source reference if set
      if (answerForm.sourceLessonId || answerForm.sourceChapterId) {
        await updateAnswerSource({
          id: answerId,
          sourceLessonId: answerForm.sourceLessonId || undefined,
          sourceChapterId: answerForm.sourceChapterId || undefined,
        }).unwrap();
      }

      setAnswerDialog(false);
      refetchQuestions();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Operation failed');
    }
  };

  if (examLoading) return <Box>Loading...</Box>;
  if (!exam) return <Box>Exam not found</Box>;

  return (
    <Box>
      <PageHeader
        title={exam.title}
        subtitle={`${exam.examType} - ${exam.timeLimitMinutes || 0} minutes`}
        breadcrumbs={[{ label: 'QCM' }, { label: 'Exams', href: '/qcm/exams' }, { label: exam.title }]}
        action={{ label: 'Add Question', onClick: handleCreateQuestion }}
      />

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="body2" color="text.secondary">
          Questions: {questionsData?.length || 0} | Passing Score: {exam.passingScore}%
        </Typography>
      </Paper>

      {questionsData?.map((question, qIndex) => (
        <Accordion key={question.id} sx={{ mb: 1 }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', pr: 2 }}>
              <Chip label={`Q${qIndex + 1}`} size="small" color="primary" />
              <Typography sx={{ flex: 1 }}>{question.questionText}</Typography>
              <Chip label={question.questionType} size="small" variant="outlined" />
              <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleEditQuestion(question); }}><EditIcon fontSize="small" /></IconButton>
              <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); handleDeleteQuestion(question); }}><DeleteIcon fontSize="small" /></IconButton>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <QuestionAnswers
              questionId={question.id}
              onEdit={handleEditAnswer}
              onDelete={handleDeleteAnswer}
              onCreate={() => handleCreateAnswer(question.id)}
              chapters={chapters?.items || []}
              lessons={lessons?.items || []}
            />
          </AccordionDetails>
        </Accordion>
      ))}

      {/* Question Dialog */}
      <Dialog open={questionDialog} onClose={() => setQuestionDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editQuestion ? 'Edit Question' : 'Add Question'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth label="Question" value={questionForm.questionText} onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })} margin="normal" multiline rows={3} />
          <TextField fullWidth label="Question (Arabic)" value={questionForm.questionTextAr} onChange={(e) => setQuestionForm({ ...questionForm, questionTextAr: e.target.value })} margin="normal" multiline rows={3} />
          <TextField fullWidth select label="Type" value={questionForm.questionType} onChange={(e) => setQuestionForm({ ...questionForm, questionType: e.target.value as QuestionType })} margin="normal">
            <MenuItem value="SINGLE_CHOICE">Single Choice</MenuItem>
            <MenuItem value="MULTIPLE_CHOICE">Multiple Choice</MenuItem>
            <MenuItem value="TRUE_FALSE">True/False</MenuItem>
          </TextField>
          <TextField fullWidth label="Explanation" value={questionForm.explanation} onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })} margin="normal" multiline rows={2} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setQuestionDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmitQuestion} variant="contained">{editQuestion ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>

      {/* Answer Dialog */}
      <Dialog open={answerDialog} onClose={() => setAnswerDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editAnswer ? 'Edit Answer' : 'Add Answer'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth label="Answer Text" value={answerForm.answerText} onChange={(e) => setAnswerForm({ ...answerForm, answerText: e.target.value })} margin="normal" multiline rows={2} />
          <TextField fullWidth label="Answer Text (Arabic)" value={answerForm.answerTextAr} onChange={(e) => setAnswerForm({ ...answerForm, answerTextAr: e.target.value })} margin="normal" multiline rows={2} />
          <FormControlLabel control={<Switch checked={answerForm.isCorrect} onChange={(e) => setAnswerForm({ ...answerForm, isCorrect: e.target.checked })} />} label="Correct Answer" sx={{ mt: 1, mb: 1 }} />
          <TextField fullWidth label="Explanation" value={answerForm.explanation} onChange={(e) => setAnswerForm({ ...answerForm, explanation: e.target.value })} margin="normal" multiline rows={2} />
          <Divider sx={{ my: 2 }} />
          <Typography variant="subtitle2" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <SourceIcon fontSize="small" /> Source Reference
          </Typography>
          <TextField fullWidth select label="Source Chapter" value={answerForm.sourceChapterId} onChange={(e) => setAnswerForm({ ...answerForm, sourceChapterId: Number(e.target.value) })} margin="normal">
            <MenuItem value={0}>None</MenuItem>
            {chapters?.items?.map((c) => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
          </TextField>
          <TextField fullWidth select label="Source Lesson" value={answerForm.sourceLessonId} onChange={(e) => setAnswerForm({ ...answerForm, sourceLessonId: Number(e.target.value) })} margin="normal">
            <MenuItem value={0}>None</MenuItem>
            {lessons?.items?.map((l) => <MenuItem key={l.id} value={l.id}>{l.title}</MenuItem>)}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAnswerDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmitAnswer} variant="contained">{editAnswer ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

function QuestionAnswers({ questionId, onEdit, onDelete, onCreate, chapters, lessons }: {
  questionId: number;
  onEdit: (a: Answer) => void;
  onDelete: (a: Answer) => void;
  onCreate: () => void;
  chapters: { id: number; title: string }[];
  lessons: { id: number; title: string }[];
}) {
  const { data } = useGetAnswersByQuestionQuery(questionId);

  const getSourceLabel = (a: Answer) => {
    if (a.sourceLessonId) {
      const lesson = lessons.find(l => l.id === a.sourceLessonId);
      return lesson ? `Lesson: ${lesson.title}` : `Lesson #${a.sourceLessonId}`;
    }
    if (a.sourceChapterId) {
      const chapter = chapters.find(c => c.id === a.sourceChapterId);
      return chapter ? `Chapter: ${chapter.title}` : `Chapter #${a.sourceChapterId}`;
    }
    return null;
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2">Answers</Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={onCreate}>Add Answer</Button>
      </Box>
      <List dense>
        {data?.map((answer, index) => (
          <ListItem key={answer.id} sx={{ bgcolor: answer.isCorrect ? 'success.light' : 'grey.100', mb: 0.5, borderRadius: 1 }}>
            <ListItemText
              primary={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip label={String.fromCharCode(65 + index)} size="small" color={answer.isCorrect ? 'success' : 'default'} />
                  {answer.answerText}
                </Box>
              }
              secondary={
                getSourceLabel(answer) && (
                  <Chip icon={<SourceIcon />} label={getSourceLabel(answer)} size="small" variant="outlined" sx={{ mt: 0.5 }} />
                )
              }
            />
            <IconButton size="small" onClick={() => onEdit(answer)}><EditIcon fontSize="small" /></IconButton>
            <IconButton size="small" color="error" onClick={() => onDelete(answer)}><DeleteIcon fontSize="small" /></IconButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
