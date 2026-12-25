import { useDeleteNewsCategory } from '@/services/news-category.service';
import { Button, Modal, Space } from 'antd';
import { memo } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const Action = ({ item }) => {
  const navigate = useNavigate();
  const { mutate: deleteMutate, isPending: deleteLoading } = useDeleteNewsCategory();

  const handleDelete = () => {
    const articleCount = Number(item.article_count) || 0;

    Modal.confirm({
      title: `Xóa danh mục "${item.name}"?`,
      content: articleCount
        ? `Có ${articleCount} bài viết đang thuộc danh mục này. Các bài viết KHÔNG bị xóa, chỉ bị gỡ khỏi danh mục (vẫn hiện ở trang Công thức pha chế). Hành động này không thể hoàn tác.`
        : 'Danh mục chưa có bài viết nào. Hành động này không thể hoàn tác.',
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: () => deleteMutate({ id: item.id })
    });
  };

  return (
    <Space size="small">
      <Button
        type="link"
        icon={<FaEdit />}
        onClick={() => navigate(`/news-categories/${item.id}/edit`)}
        title="Chỉnh sửa"
      />
      {!item.is_root && (
        <Button type="link" danger icon={<FaTrash />} onClick={handleDelete} title="Xóa" loading={deleteLoading} />
      )}
    </Space>
  );
};

export default memo(Action);
