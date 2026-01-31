'use client';

import { useState } from 'react';
import { Box, Chip } from '@mui/material';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, Column } from '@/components/ui/DataTable';
import { useGetExamsQuery } from '@/api/client';
import { Exam } from '@/types';

export default function QuestionsPage() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  const { data, isLoading } = useGetExamsQuery({ page: page + 1, pageSize });

  const columns: Column<Exam>[] = [
    { key: 'id', label: 'ID', width: 80 },
    { key: 'title', label: 'Exam Title' },
    { key: 'examType', label: 'Type', render: (row) => <Chip label={row.examType} size="small" /> },
    { key: 'questionCount', label: 'Questions', width: 100 },
  ];

  const handleView = (item: Exam) => {
    router.push(`/qcm/exams/${item.id}`);
  };

  return (
    <Box>
      <PageHeader
        title="Questions"
        subtitle="Select an exam to manage its questions and answers"
        breadcrumbs={[{ label: 'QCM' }, { label: 'Questions' }]}
      />

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        loading={isLoading}
        totalCount={data?.totalCount ?? 0}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        onView={handleView}
        searchable={true}
      />
    </Box>
  );
}
