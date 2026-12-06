import { AppLink } from "@/components/AppLink";
import { PageHeading } from "@/components/PageHeading";
export default function NotFound() {
  return (
    <PageHeading
      title="Không tìm thấy"
      description="Đường dẫn không hợp lệ."
      actions={<AppLink to="/overview" label="Về tổng quan" />}
    />
  );
}
