import { ErrorScreen } from '@/components/effect-screen';
import { useQueryNewsCategoryList } from '@/services/news-category.service';
import { WEBSITE_NAME } from '@/utils/resource';
import { Button, Table, Tag } from 'antd';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Action from './action';

// Chỉ Cẩm nang pha chế có danh mục con; mỗi danh mục gốc là 1 trang tổng /<slug>.
const CHILD_PATH_PREFIX = '/cam-nang-pha-che';

// Cột không phụ thuộc state/props nên khai báo 1 lần ở module, không tạo lại mỗi lần render.
const COLUMNS = [
  {
    title: 'STT',
    key: 'index',
    width: 60,
    align: 'center',
    render: (_, __, index) => index + 1
  },
  {
    title: 'Tên danh mục',
    dataIndex: 'name',
    width: 220,
    render: (text, { is_root }) => (
      <div className="font-medium text-gray-800">
        {text}
        {is_root && (
          <Tag color="blue" className="ml-2">
            Danh mục gốc
          </Tag>
        )}
      </div>
    )
  },
  {
    title: 'Đường dẫn',
    dataIndex: 'slug',
    width: 320,
    render: (slug, { is_root }) => (
      <div className="text-blue-600 break-all">{is_root ? `/${slug}` : `${CHILD_PATH_PREFIX}/${slug}`}</div>
    )
  },
  {
    title: 'Thứ tự',
    dataIndex: 'priority',
    width: 90,
    align: 'center',
    render: (priority, { is_root }) => (is_root ? '—' : priority ?? 0)
  },
  {
    title: 'Số bài viết',
    dataIndex: 'article_count',
    width: 110,
    align: 'center',
    render: (count, { is_root }) => (is_root ? '—' : Number(count) || 0)
  },
  {
    title: 'Trạng thái',
    dataIndex: 'is_active',
    width: 110,
    align: 'center',
    // Gốc là trang tổng, luôn hiện (không xét is_active).
    render: (active, { is_root }) =>
      active || is_root ? <Tag color="green">Đang hiện</Tag> : <Tag color="default">Đang ẩn</Tag>
  },
  {
    title: 'Hành động',
    key: 'action',
    width: 120,
    align: 'center',
    render: (_, record) => <Action item={record} />
  }
];

const NewsCategoryList = () => {
  const { data, isLoading, error } = useQueryNewsCategoryList();

  return (
    <div>
      <Helmet>
        <title>Danh mục bài viết | {WEBSITE_NAME}</title>
      </Helmet>

      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-bold text-gray-800">Danh mục bài viết</h1>
        <Link to="/news-categories/create">
          <Button type="primary" size="large">
            Tạo danh mục
          </Button>
        </Link>
      </div>
      <p className="text-gray-500 mb-6">
        Danh mục gốc là các trang tổng trên menu website. Danh mục còn lại nằm trong dropdown của mục{' '}
        {CHILD_PATH_PREFIX}, sắp xếp theo Thứ tự tăng dần.
      </p>

      {error ? (
        <ErrorScreen message={error.message} className="mt-20" />
      ) : (
        <div className="bg-white rounded-lg shadow">
          <Table
            columns={COLUMNS}
            dataSource={data}
            rowKey="id"
            loading={isLoading}
            pagination={false}
            scroll={{ x: 1000 }}
            size="middle"
            bordered
          />
        </div>
      )}
    </div>
  );
};

export default NewsCategoryList;
