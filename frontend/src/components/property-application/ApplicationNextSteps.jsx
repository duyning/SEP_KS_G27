const NEXT_STEPS = [
  {
    number: 1,
    title: 'Nhân viên kiểm tra thông tin',
    description: 'NestHub sẽ kiểm tra và đối chiếu thông tin, giấy tờ bạn đã cung cấp.',
  },
  {
    number: 2,
    title: 'Bổ sung hồ sơ nếu được yêu cầu',
    description: 'Nếu hồ sơ cần chỉnh sửa hoặc bổ sung, hệ thống sẽ thông báo để bạn cập nhật.',
  },
  {
    number: 3,
    title: 'Nhận thông báo kết quả',
    description: 'Bạn sẽ nhận được thông báo khi hồ sơ có kết quả thẩm định.',
  },
];

export default function ApplicationNextSteps() {
  return (
    <section className="pas-card pas-next-steps-card" aria-labelledby="pas-next-steps-title">
      <h3 id="pas-next-steps-title" className="pas-side-card-title">
        Điều gì diễn ra tiếp theo?
      </h3>

      <ol className="pas-next-steps-list">
        {NEXT_STEPS.map((step, index) => (
          <li key={step.number} className="pas-next-step-item">
            <div className="pas-next-step-track" aria-hidden="true">
              <span className="pas-next-step-circle">{step.number}</span>
              {index < NEXT_STEPS.length - 1 && <span className="pas-next-step-line" />}
            </div>
            <div className="pas-next-step-copy">
              <strong>{step.title}</strong>
              <p>{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
