import { ButtonBack } from '@/components/button';
import { ErrorScreen, LoadingScreen } from '@/components/effect-screen';
import Editor from '@/components/form/editor';
import FormItemUpload from '@/components/form/form-upload';
import { useCreateNews, useQueryNewsDetail, useUpdateNews } from '@/services/news.service';
import { useQueryNewsCategoryList } from '@/services/news-category.service';
import { NEWS_TYPE_OPTIONS, NEWS_TYPES } from '@/utils/news-types.constants';
import { API, getWebsiteCode } from '@/utils/API';
import { getHtmlContentWithTOC, showToast, useFormType, useScrollTop } from '@/utils/helper';
import { WEBSITE_NAME } from '@/utils/resource';
import { Button, ConfigProvider, DatePicker, Form, Input, Select } from 'antd';
import locale from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { useCallback, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useParams } from 'react-router-dom';
import GuideGetLink from './guide-get-link';

// Danh mục công thức chỉ áp dụng cho lermao. Site chốt 1 lần khi tải trang (xem utils/API.js) nên tính ở module.
const RECIPE_CATEGORY_ENABLED = getWebsiteCode() === 'lermao';

const NewsCreate = () => {
  const { id } = useParams();
  const { isPending: loadingCreate, mutate: createMutate } = useCreateNews();
  const { isPending: loadingUpdate, mutate: updateMutate } = useUpdateNews(id);

  const { isLoading: loadingDetail, data: newsDetail, error: errorDetail } = useQueryNewsDetail(id);
  const { isDetail } = useFormType();
  const [hasTableOfContents, setHasTableOfContents] = useState(false);

  // Gọi trước các early return (rules of hooks). Site khác lermao: query tắt, không gọi API.
  const { data: recipeCategories, isLoading: loadingRecipeCategories } = useQueryNewsCategoryList(
    NEWS_TYPES.CONG_THUC_PHA_CHE,
    { enabled: RECIPE_CATEGORY_ENABLED }
  );
  const recipeCategoryOptions = useMemo(
    () =>
      (recipeCategories || [])
        .filter((category) => !category.is_root) // gốc là trang tổng, không gán bài viết
        .map((category) => ({
          value: category.id,
          label: category.is_active ? category.name : `${category.name} (đang ẩn)`
        })),
    [recipeCategories]
  );

  const onFinish = useCallback(
    (values) => {
      const { title, htmlContent, description, imagesUrl, type, embedUrl, titleMeta, createdDate, newsCategoryId } =
        values || {};
      const fileData = imagesUrl?.fileList || imagesUrl || [];
      const fileList = fileData?.[fileData.length - 1] ? [fileData?.[fileData.length - 1]] : [];

      Promise.all(
        fileList.map(async (item) => {
          if (item.url) {
            return item.url;
          }

          if (!item?.originFileObj) {
            return null;
          }

          const formData = new FormData();
          formData.append('file', item?.originFileObj);
          return await API.request({
            url: '/api/file/upload',
            method: 'POST',
            params: formData,
            isUpload: true,
            headers: {
              'X-Force-Signature': import.meta.env.VITE_API_KEY
            }
          });
        })
      )
        .then((imagesUrl) => {
          const data = {
            title,
            titleMeta,
            htmlContent: getHtmlContentWithTOC(htmlContent, hasTableOfContents),
            description,
            imagesUrl,
            type,
            embedUrl: embedUrl?.trim() || null,
            createdDate: createdDate ? createdDate.toISOString() : undefined,
            // Chỉ lermao gửi field này (dieptra giữ payload như cũ). Đổi sang type khác thì gỡ danh mục.
            ...(RECIPE_CATEGORY_ENABLED && {
              newsCategoryId: type === NEWS_TYPES.CONG_THUC_PHA_CHE ? newsCategoryId ?? null : null
            })
          };
          id ? updateMutate(data) : createMutate(data);
        })
        .catch((e) => {
          showToast({ type: 'error', message: `Tải ảnh bài viết thất bại. ${e.message}` });
        });
    },
    [createMutate, updateMutate, id, hasTableOfContents]
  );

  useScrollTop();

  if (loadingDetail) {
    return <LoadingScreen className="mt-20" />;
  }

  if (errorDetail) {
    return <ErrorScreen message={errorDetail?.message} className="mt-20" />;
  }

  const { title, description, htmlContent, imagesUrl, type, embedUrl, titleMeta, createdDate, newsCategoryId } =
    newsDetail || {};

  const initialImages = Array.isArray(imagesUrl) ? imagesUrl.map((i) => ({ name: '', url: i })) : undefined;

  const defaultImages = Array.isArray(imagesUrl)
    ? imagesUrl.map((i) => ({
        type: 'image/*',
        url: i,
        uid: i,
        name: ''
      }))
    : undefined;

  return (
    <div className="w-full md:w-[60%] lg:w-[50%] 2xl:w-[65%] mx-auto mb-10">
      <Helmet>
        <title>
          {id ? 'Cập nhật' : 'Tạo'} tin tức | {WEBSITE_NAME}
        </title>
      </Helmet>

      <Form
        name="newsForm"
        labelCol={{ span: 24 }}
        wrapperCol={{ span: 24 }}
        initialValues={{ remember: true }}
        onFinish={onFinish}
        autoComplete="off"
        className="mt-10"
      >
        <Form.Item
          label={<p className="font-bold text-md">Tiêu đề</p>}
          name="title"
          initialValue={title}
          rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
        >
          <Input className="py-2" disabled={isDetail} />
        </Form.Item>

        <Form.Item
          label={<p className="font-bold text-md">Title Meta</p>}
          name="titleMeta"
          initialValue={titleMeta}
          rules={[{ required: true, message: 'Vui lòng nhập title meta' }]}
        >
          <Input className="py-2" disabled={isDetail} placeholder="Nhập title meta" />
        </Form.Item>

        <Form.Item
          label={<p className="font-bold text-md">Loại bài viết</p>}
          name="type"
          initialValue={type || 'NEWS'}
          rules={[{ required: true, message: 'Vui lòng chọn loại bài viết' }]}
        >
          <Select className="h-10" placeholder="Chọn loại bài viết" disabled={isDetail} options={NEWS_TYPE_OPTIONS} />
        </Form.Item>

        {/* Danh mục công thức (chỉ lermao): chỉ hiện khi loại bài viết là Công thức pha chế */}
        {RECIPE_CATEGORY_ENABLED && (
          <Form.Item noStyle shouldUpdate={(prev, cur) => prev.type !== cur.type}>
            {({ getFieldValue }) =>
              getFieldValue('type') === NEWS_TYPES.CONG_THUC_PHA_CHE && (
                <Form.Item
                  label={<p className="font-bold text-md">Danh mục bài viết</p>}
                  name="newsCategoryId"
                  initialValue={newsCategoryId ?? undefined}
                  extra="Không bắt buộc. Bài chưa có danh mục vẫn hiện ở trang Công thức pha chế."
                >
                  <Select
                    allowClear
                    showSearch
                    optionFilterProp="label"
                    className="h-10"
                    placeholder="Chọn danh mục bài viết"
                    disabled={isDetail}
                    loading={loadingRecipeCategories}
                    options={recipeCategoryOptions}
                    notFoundContent="Chưa có danh mục. Tạo ở menu Danh mục bài viết"
                  />
                </Form.Item>
              )
            }
          </Form.Item>
        )}

        {/* Ngày tạo: mặc định hiện tại (tạo mới) / ngày cũ (sửa). Không cho chọn tương lai. */}
        <ConfigProvider locale={locale}>
          <Form.Item
            label={<p className="font-bold text-md">Ngày tạo</p>}
            name="createdDate"
            initialValue={createdDate ? dayjs(createdDate) : dayjs()}
            rules={[
              { required: true, message: 'Vui lòng chọn ngày tạo' },
              {
                validator: (_, value) =>
                  value && value.isAfter(dayjs())
                    ? Promise.reject(new Error('Không được chọn thời điểm trong tương lai'))
                    : Promise.resolve()
              }
            ]}
          >
            <DatePicker
              showTime={{ format: 'HH:mm' }}
              format="DD/MM/YYYY HH:mm"
              style={{ width: '100%' }}
              className="h-10"
              placeholder="Chọn ngày tạo"
              disabledDate={(current) => current && current.isAfter(dayjs(), 'day')}
              disabled={isDetail}
            />
          </Form.Item>
        </ConfigProvider>

        <Form.Item label={<p className="font-bold text-md">Mô tả</p>} name="description" initialValue={description}>
          <Input className="py-2" disabled={isDetail} />
        </Form.Item>

        <FormItemUpload
          disabled={isDetail}
          name="imagesUrl"
          label="Ảnh đại diện"
          accept=".JPG, .JPEG, .PNG, .GIF, .BMP, .HEIC, .SVG"
          initialValue={initialImages}
          defaultFileList={defaultImages}
        />

        {/* THÊM MỚI: Video embed field */}
        <Form.Item
          label={<p className="font-bold text-md">Link video nhúng (tùy chọn)</p>}
          name="embedUrl"
          initialValue={embedUrl}
        >
          <Input.TextArea
            rows={4}
            className="py-2"
            placeholder="Mẫu: https://www.youtube.com/embed/4letvWcz-ic?si=vn0hTIJto8GLbiRl"
            disabled={isDetail}
          />
        </Form.Item>

        {/* THÊM MỚI: Guide component */}
        {!isDetail && <GuideGetLink />}

        <Form.Item
          label={<p className="font-bold text-md">Nội dung</p>}
          name="htmlContent"
          initialValue={htmlContent}
          rules={[{ required: true, message: 'Vui lòng nhập nội dung' }]}
        >
          <Editor
            showCreateTableOfContents
            getCreateTableOfContents={(value) => setHasTableOfContents(value)}
            defaultValue={htmlContent}
            disabled={isDetail}
          />
        </Form.Item>

        <div className="flex items-center gap-8 mt-20 justify-center">
          <div className="hidden md:block">
            <ButtonBack route="/news" />
          </div>

          {!isDetail ? (
            <Form.Item className="mb-0">
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                className="px-10"
                loading={loadingCreate || loadingUpdate}
              >
                <span className="font-semibold">{id ? 'Cập nhật' : 'Tạo mới'}</span>
              </Button>
            </Form.Item>
          ) : (
            <Link to={`/news/${id}/edit`} onClick={() => window.scrollTo(0, 0)}>
              <span className="font-semibold px-10 py-3 bg-blue-500 text-white rounded-md duration-200 hover:bg-blue-600">
                Chỉnh sửa
              </span>
            </Link>
          )}
        </div>
      </Form>
    </div>
  );
};

export default NewsCreate;
