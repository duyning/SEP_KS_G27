# Module Cộng đồng và kiểm duyệt · Kiểm thử. test_scraper.py · F01244 · docs/modules/M08.md.
# Bao phủ các hành vi của thu thập nội dung qua các ca kiểm thử trong tệp.
# Phụ thuộc nội bộ gồm «main.py».
# Điểm đọc đầu tiên gồm «ScraperTests», «test_album_collects_all_attachments_without_comment_or_avatar_images», «test_partial_gallery_results_are_merged_without_duplicate_renditions», «test_only_facebook_group_urls_are_accepted», «test_relative_time_and_post_identity», «test_internal_token_is_required_even_for_auth», «test_demo_and_arbitrary_session_path_do_not_bypass_real_collection».
"""Offline contract tests; never opens Facebook or a browser."""
import unittest
from unittest.mock import AsyncMock, patch
from types import SimpleNamespace
from datetime import datetime, timezone, timedelta
from pydantic import ValidationError
import main


# Tổ chức dữ liệu và phương thức cho thu thập nội dung.
class ScraperTests(unittest.IsolatedAsyncioTestCase):
    # Xử lý «test_album_collects_all_attachments_without_comment_or_avatar_images» trong phạm vi bình luận.
    # Điểm gọi trong thân hàm gồm «photo», «main._collect_images_from_node», «self.assertEqual», «set».
    def test_album_collects_all_attachments_without_comment_or_avatar_images(self):
        # Xử lý «photo» trong phạm vi thu thập nội dung.
        # Đầu vào gồm «name».
        # Trả kết quả về bên gọi.
        def photo(name):
            return {"__typename": "Photo", "image": {"uri": f"https://scontent.xx.fbcdn.net/{name}.jpg"}}
        payload = {"all_subattachments": {"nodes": [{"media": photo("one")}, {"media": photo("two")}]},
                   "attachments": [{"media": photo("three")}],
                   "subattachments": {"edges": [{"node": {"media": photo("four")}}]},
                   "comments": {"media": photo("comment")}, "actors": [{"media": photo("avatar")}]}
        images = main._collect_images_from_node(payload)
        self.assertEqual(set(images), {f"https://scontent.xx.fbcdn.net/{name}.jpg" for name in ("one", "two", "three", "four")})

    # Xử lý «test_partial_gallery_results_are_merged_without_duplicate_renditions» trong phạm vi thu thập nội dung.
    # Điểm gọi trong thân hàm gồm «self.assertEqual», «main.merge_images».
    def test_partial_gallery_results_are_merged_without_duplicate_renditions(self):
        self.assertEqual(main.merge_images(["https://scontent.xx.fbcdn.net/a.jpg?token=one"],
                                          ["https://scontent.xx.fbcdn.net/a.jpg?token=two", "https://scontent.xx.fbcdn.net/b.jpg"]),
                         ["https://scontent.xx.fbcdn.net/a.jpg?token=one", "https://scontent.xx.fbcdn.net/b.jpg"])

    # Xử lý «test_only_facebook_group_urls_are_accepted» trong phạm vi nhóm.
    # Điểm gọi trong thân hàm gồm «self.assertRaises», «main.ScrapeRequest», «self.assertEqual».
    def test_only_facebook_group_urls_are_accepted(self):
        for value in ("http://localhost/", "https://facebook.com@localhost/groups/a", "https://evil.example/groups/a"):
            with self.assertRaises(ValidationError):
                main.ScrapeRequest(groupUrl=value)
        req = main.ScrapeRequest(groupUrl="https://www.facebook.com/groups/hoalac/?ref=test")
        self.assertEqual(req.groupUrl, "https://www.facebook.com/groups/hoalac")

    # Xử lý «test_relative_time_and_post_identity» trong phạm vi bài đăng · định danh.
    # Điểm gọi trong thân hàm gồm «datetime.now», «self.assertEqual», «main.parse_time», «timedelta», «main.extract_post_identity».
    def test_relative_time_and_post_identity(self):
        now = datetime.now(timezone.utc)
        self.assertEqual(main.parse_time("30 phút", now), now - timedelta(minutes=30))
        self.assertEqual(main.extract_post_identity("https://www.facebook.com/groups/hoalac/posts/123/", "hoalac"), ("hoalac", "123"))
        self.assertEqual(main.extract_post_identity("https://evil.example/groups/hoalac/posts/123/", "hoalac"), (None, None))

    # Xử lý «test_internal_token_is_required_even_for_auth» trong phạm vi token · tài khoản và xác thực.
    # Điểm gọi trong thân hàm gồm «AsyncMock», «patch.dict», «main.internal_access», «SimpleNamespace», «self.assertEqual», «handler.assert_not_awaited».
    async def test_internal_token_is_required_even_for_auth(self):
        handler = AsyncMock(return_value="ok")
        with patch.dict(main.os.environ, {"SCRAPER_API_TOKEN": "test-secret"}):
            response = await main.internal_access(SimpleNamespace(headers={}), handler)
            self.assertEqual(response.status_code, 403)
            handler.assert_not_awaited()
            self.assertEqual(await main.internal_access(SimpleNamespace(headers={"X-Scraper-Token": "test-secret"}), handler), "ok")

    # Xử lý «test_demo_and_arbitrary_session_path_do_not_bypass_real_collection» trong phạm vi phiên.
    # Điểm gọi trong thân hàm gồm «main.ScrapeRequest», «self.assertFalse», «hasattr», «patch.object», «AsyncMock», «self.assertEqual».
    async def test_demo_and_arbitrary_session_path_do_not_bypass_real_collection(self):
        req = main.ScrapeRequest(groupUrl="https://www.facebook.com/groups/hoalac", demo=True, sessionPath="arbitrary.json")
        self.assertFalse(hasattr(req, "sessionPath"))
        with patch.object(main, "collect", new=AsyncMock(return_value={"posts": []})) as collect:
            self.assertEqual(await main.scrape(req), {"posts": []})
            collect.assert_awaited_once()

    # Xử lý «test_busy_session_is_rejected» trong phạm vi phiên.
    # Điểm gọi trong thân hàm gồm «self.assertRaises», «main.scrape», «main.ScrapeRequest», «self.assertEqual».
    async def test_busy_session_is_rejected(self):
        async with main.lock:
            with self.assertRaises(main.HTTPException) as error:
                await main.scrape(main.ScrapeRequest(groupUrl="https://www.facebook.com/groups/hoalac"))
            self.assertEqual(error.exception.status_code, 409)


if __name__ == "__main__":
    unittest.main()
