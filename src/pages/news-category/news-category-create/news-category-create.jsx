import { ButtonBack } from '@/components/button';
import { ErrorScreen, LoadingScreen } from '@/components/effect-screen';
import Editor from '@/components/form/editor';
import {
  useCreateNewsCategory,
  useQueryNewsCategoryDetail,
  useUpdateNewsCategory
} from '@/services/news-category.service';
import { NEWS_TYPES } from '@/utils/news-types.constants';
import { WEBSITE_NAME } from '@/utils/resource';
import { Button, Checkbox, Form, Input, InputNumber } from 'antd';
import { useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams } from 'react-router-dom';

const { TextArea } = Input;

const FORM_INITIAL_VALUES = { priority: 0, is_active: true };
const NAME_RULES = [{ required: true, whitespace: true, message: 'Vui lòng nhập tên danh mục' }];

// Gửi null (không phải undefined) để backend xoá được nội dung cũ khi người dùng xoá trắng ô.
const toNullableText = (value) => (typeof value === 'string' ? value.trim() : '') || null;

const NewsCategoryCreate = () => {
  const { id } = useParams();
  const [form] = Form.useForm();
  const { data: categoryDetail, isPending: loadingDetail, error: errorDetail } = useQueryNewsCategoryDetail(id);
  const { mutate: createMutate, isPending: loadingCreate } = useCreateNewsCategory();
  const { mutate: updateMutate, isPending: loadingUpdate } = useUpdateNewsCategory(id);

  // Danh mục gốc = trang tổng (/cam-nang-pha-che, /workshop-pha-che, /tin-tuc): URL cố định, luôn hiện, không có thứ tự.
  const isRoot = !!categoryDetail?.is_root;

  const onFinish = (values) => {
    const slug = values.slug?.trim();
    const payload = {
      name: values.name.trim(),
      meta_title: toNullableText(values.meta_title),
      meta_description: toNullableText(values.meta_description),
      description: toNullableText(values.description),
      top_text: toNullableText(values.top_text),
      bottom_content: toNullableText(values.bottom_content),
      ...(!isRoot && {
        // Trống: tạo mới thì backend tự tạo từ tên; cập nhật thì giữ slug hiện tại.
        slug: slug || undefined,
        priority: values.priority ?? 0,
        is_active: values.is_active ?? true
      })
    };

    id ? updateMutate(payload) : createMutate({ ...payload, news_type: NEWS_TYPES.CONG_THUC_PHA_CHE });
  };

  useEffect(() => {
    if (categoryDetail) {
      form.setFieldsValue({
        name: categoryDetail.name,
        slug: categoryDetail.slug,
        priority: categoryDetail.priority ?? 0,
        meta_title: categoryDetail.meta_title,
        meta_description: categoryDetail.meta_description,
        description: categoryDetail.description,
        top_text: categoryDetail.top_text,
        bottom_content: categoryDetail.bottom_content,
        is_active: categoryDetail.is_active ?? true
      });
    }
  }, [categoryDetail, form]);

  // Query tắt khi tạo mới (không có id) nên chỉ chờ dữ liệu ở chế độ sửa.
  if (id && loadingDetail) {
    return <LoadingScreen className="mt-20" />;
  }

  if (errorDetail) {
    return <ErrorScreen message={errorDetail.message} className="mt-20" />;
  }

  if (id && !categoryDetail) {
    return <ErrorScreen message="Không tìm thấy danh mục" className="mt-20" />;
  }

  return (
    <div className="w-full md:w-[60%] lg:w-[50%] 2xl:w-[45%] mx-auto mb-10">
      <Helmet>
        <title>
          {id ? 'Cập nhật' : 'Tạo'} danh mục bài viết | {WEBSITE_NAME}
        </title>
      </Helmet>

      <Form
        form={form}
        name="newsCategoryForm"
        labelCol={{ span: 24 }}
        wrapperCol={{ span: 24 }}
        onFinish={onFinish}
        autoComplete="off"
        className="mt-10"
        initialValues={FORM_INITIAL_VALUES}
      >
        <Form.Item label={<p className="font-bold text-md">Tên danh mục</p>} name="name" rules={NAME_RULES}>
          <Input className="py-2" placeholder="Ví dụ: Trà sữa" maxLength={255} />
        </Form.Item>

        {isRoot && (
          <p className="text-gray-500 mb-6">
            Đây là trang tổng <b>/{categoryDetail.slug}</b>. Đổi tên sẽ đổi tiêu đề trang, menu và breadcrumb; đường dẫn
            giữ nguyên.
          </p>
        )}

        <Form.Item
          hidden={isRoot}
          label={<p className="font-bold text-md">Slug (đường dẫn)</p>}
          name="slug"
          extra={
            id
              ? 'Để trống = giữ slug hiện tại. Đổi slug = đổi URL trang danh mục, nhớ tạo Điều hướng URL từ URL cũ sang URL mới.'
              : 'Để trống = tự tạo từ tên. Hệ thống tự chuyển về dạng không dấu, nối bằng dấu gạch ngang.'
          }
        >
          <Input className="py-2" addonBefore="/cam-nang-pha-che/" placeholder="tra-sua" maxLength={255} />
        </Form.Item>

        <Form.Item
          hidden={isRoot}
          label={<p className="font-bold text-md">Thứ tự hiển thị</p>}
          name="priority"
          extra="Số nhỏ đứng trước trong dropdown Công Thức."
        >
          <InputNumber className="py-1" min={0} precision={0} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item label={<p className="font-bold text-md">Meta title (SEO)</p>} name="meta_title">
          <Input className="py-2" placeholder="Để trống = dùng tên danh mục" maxLength={255} />
        </Form.Item>

        <Form.Item label={<p className="font-bold text-md">Meta description (SEO)</p>} name="meta_description">
          <TextArea className="py-2" placeholder="Để trống = dùng mô tả" rows={3} />
        </Form.Item>

        <Form.Item label={<p className="font-bold text-md">Mô tả</p>} name="description">
          <TextArea className="py-2" placeholder="Mô tả ngắn về danh mục (không bắt buộc)" rows={3} />
        </Form.Item>

        <Form.Item
          label={<p className="font-bold text-md">Top Text (ô phía trên danh sách bài viết)</p>}
          name="top_text"
          tooltip="Nội dung HTML từ rich text editor, dùng cho SEO."
        >
          <Editor compact defaultValue={categoryDetail?.top_text || ''} />
        </Form.Item>

        <Form.Item
          label={<p className="font-bold text-md">Bottom Content (ô phía dưới danh sách bài viết)</p>}
          name="bottom_content"
          tooltip="Nội dung HTML từ rich text editor, dùng cho SEO."
        >
          <Editor compact defaultValue={categoryDetail?.bottom_content || ''} />
        </Form.Item>

        <Form.Item name="is_active" valuePropName="checked" hidden={isRoot}>
          <Checkbox>
            <span className="font-bold text-md">Hiển thị trên website</span>
          </Checkbox>
        </Form.Item>

        <div className="flex items-center gap-8 mt-20 justify-center">
          <div className="hidden md:block">
            <ButtonBack route="/news-categories" />
          </div>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            className="px-10"
            loading={loadingCreate || loadingUpdate}
          >
            <span className="font-semibold">{id ? 'Cập nhật danh mục' : 'Tạo danh mục'}</span>
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default NewsCategoryCreate;
