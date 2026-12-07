import { ErrorScreen } from '@/components/effect-screen';
import { useQueryNewsCategoryList } from '@/services/news-category.service';
import { NEWS_TYPES } from '@/utils/news-types.constants';
import { WEBSITE_NAME } from '@/utils/resource';
import { Button, Table, Tag } from 'antd';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import Action from './action';

const CATEGORY_PATH_PREFIX = '/cong-thuc-pha-che/';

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
    render: (text) => <div className="font-medium text-gray-800">{text}</div>
  },
  {
    title: 'Đường dẫn',
    dataIndex: 'slug',
    width: 320,
    render: (slug) => <div className="text-blue-600 break-all">{`${CATEGORY_PATH_PREFIX}${slug}`}</div>
  },
  {
    title: 'Thứ tự',
    dataIndex: 'priority',
    width: 90,
    align: 'center',
    render: (priority) => priority ?? 0
  },
  {
    title: 'Số bài viết',
    dataIndex: 'article_count',
    width: 110,
    align: 'center',
    render: (count) => Number(count) || 0
  },
  {
    title: 'Trạng thái',
    dataIndex: 'is_active',
    width: 110,
    align: 'center',
    render: (active) => (active ? <Tag color="green">Đang hiện</Tag> : <Tag color="default">Đang ẩn</Tag>)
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
  const { data, isLoading, error } = useQueryNewsCategoryList(NEWS_TYPES.CONG_THUC_PHA_CHE);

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
        Danh mục đang hiện sẽ nằm trong dropdown &quot;Công Thức&quot; trên header website, sắp xếp theo Thứ tự tăng
        dần.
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
