import { API } from '@/utils/API';
import { showToast } from '@/utils/helper';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

// Danh mục bài viết: hiện chỉ dùng cho "Công thức pha chế" của site lermao (backend trả 400 với site khác).
const LIST_KEY = 'GET_NEWS_CATEGORY_LIST';
const DETAIL_KEY = 'GET_NEWS_CATEGORY_DETAIL';
const LIST_ROUTE = '/news-categories';

// Backend trả mảng trần; vẫn nhận wrapper { data: [...] } để không vỡ nếu đổi format.
const toList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

// Không truyền type = lấy mọi loại (trang Danh mục bài viết).
export const useQueryNewsCategoryList = (type, { enabled = true } = {}) => {
  return useQuery({
    queryKey: [LIST_KEY, type],
    queryFn: async () => {
      const response = await API.request({
        url: '/api/news-category',
        params: { type }
      });

      return toList(response);
    },
    enabled
  });
};

export const useQueryNewsCategoryDetail = (id) => {
  return useQuery({
    queryKey: [DETAIL_KEY, id],
    queryFn: async () => {
      const response = await API.request({
        url: `/api/news-category/${id}`
      });

      return response?.data || null;
    },
    enabled: !!id
  });
};

export const useCreateNewsCategory = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params) => {
      return API.request({
        url: '/api/news-category',
        method: 'POST',
        params
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LIST_KEY] });

      showToast({ type: 'success', message: 'Tạo danh mục thành công' });
      navigate(LIST_ROUTE);
    },
    onError: (error) => {
      showToast({
        type: 'error',
        message: `Tạo danh mục thất bại. ${error.message}`
      });
    }
  });
};

export const useUpdateNewsCategory = (id) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params) => {
      return API.request({
        url: `/api/news-category/${id}`,
        method: 'PATCH',
        params
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [LIST_KEY] });
      queryClient.invalidateQueries({ queryKey: [DETAIL_KEY, id] });

      showToast({ type: 'success', message: 'Cập nhật danh mục thành công' });
      navigate(LIST_ROUTE);
    },
    onError: (error) => {
      showToast({
        type: 'error',
        message: `Cập nhật danh mục thất bại. ${error.message}`
      });
    }
  });
};

export const useDeleteNewsCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }) => {
      return API.request({
        url: `/api/news-category/${id}`,
        method: 'DELETE'
      });
    },
    onSuccess: (response, { id }) => {
      queryClient.invalidateQueries({ queryKey: [LIST_KEY] });
      queryClient.removeQueries({ queryKey: [DETAIL_KEY, id] });
      // Bài viết của danh mục bị gỡ về NULL (FK SET NULL). Phải XOÁ cache chi tiết bài viết chứ không chỉ invalidate:
      // useQueryNewsDetail trả thẳng cache cũ qua getQueryData, form sẽ nhận newsCategoryId đã bị xoá.
      queryClient.removeQueries({ queryKey: ['GET_NEWS_DETAIL'] });

      const detached = Number(response?.detached_articles) || 0;
      showToast({
        type: 'success',
        message: detached
          ? `Xóa danh mục thành công. Đã gỡ ${detached} bài viết khỏi danh mục`
          : 'Xóa danh mục thành công'
      });
    },
    onError: (error) => {
      showToast({
        type: 'error',
        message: `Xóa danh mục thất bại. ${error.message}`
      });
    }
  });
};
